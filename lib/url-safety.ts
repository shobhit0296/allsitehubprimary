import dns from 'node:dns/promises';
import net from 'node:net';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'metadata',
]);

export function isPrivateIp(ip: string): boolean {
  const clean = ip.trim().toLowerCase();

  // Handle IPv4-mapped IPv6 like ::ffff:127.0.0.1
  if (clean.startsWith('::ffff:')) {
    const mapped = clean.slice(7);
    if (net.isIPv4(mapped)) return isPrivateIp(mapped);
    return true;
  }

  if (net.isIPv4(clean)) {
    const parts = clean.split('.').map(Number);
    if (parts.length !== 4 || parts.some(p => Number.isNaN(p) || p < 0 || p > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    if (a >= 224) return true; // multicast/reserved
    return false;
  }

  if (net.isIPv6(clean)) {
    if (clean === '::' || clean === '::1') return true;
    if (clean.startsWith('fc') || clean.startsWith('fd')) return true; // ULA
    if (clean.startsWith('fe80:') || clean.startsWith('fe9') || clean.startsWith('fea') || clean.startsWith('feb')) {
      return true; // link-local
    }
    if (clean.startsWith('ff')) return true; // multicast
    return false;
  }

  return true;
}

export async function assertSafePublicUrl(rawUrl: string): Promise<{ ok: true; url: URL } | { ok: false; error: string }> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { ok: false, error: 'Invalid URL format.' };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { ok: false, error: 'Only http:// and https:// URLs are allowed.' };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, error: 'URLs with embedded credentials are not allowed.' };
  }

  const host = parsed.hostname.toLowerCase();
  if (!host || BLOCKED_HOSTNAMES.has(host) || host.endsWith('.local') || host.endsWith('.internal')) {
    return { ok: false, error: 'Private or internal hostnames are blocked.' };
  }

  if (net.isIP(host)) {
    if (isPrivateIp(host)) {
      return { ok: false, error: 'Private or loopback IP addresses are blocked.' };
    }
    return { ok: true, url: parsed };
  }

  try {
    const records = await dns.lookup(host, { all: true, verbatim: true });
    if (!records.length) {
      return { ok: false, error: 'Could not resolve hostname.' };
    }
    for (const r of records) {
      if (isPrivateIp(r.address)) {
        return { ok: false, error: 'Hostname resolves to a private or internal IP address.' };
      }
    }
  } catch {
    // Allow fallback on environments where dns.lookup is restricted; caller fetch timeout still applies.
    return { ok: false, error: 'DNS resolution failed for hostname.' };
  }

  return { ok: true, url: parsed };
}

export async function safeFetch(
  rawUrl: string,
  init: { method?: 'GET' | 'HEAD'; timeoutMs?: number; maxBytes?: number; headers?: Record<string, string> } = {}
): Promise<{
  ok: boolean;
  status: number;
  finalUrl: string;
  contentType: string;
  body: string;
  redirects: number;
  error?: string;
}> {
  const timeoutMs = init.timeoutMs ?? 8000;
  const maxBytes = init.maxBytes ?? 250_000;
  const method = init.method ?? 'GET';
  let currentUrl = rawUrl;
  let redirects = 0;

  while (redirects <= 4) {
    const check = await assertSafePublicUrl(currentUrl);
    if (!check.ok) {
      return { ok: false, status: 0, finalUrl: currentUrl, contentType: '', body: '', redirects, error: check.error };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(check.url.toString(), {
        method,
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'AllSiteHubBot/1.0 (+https://www.allsitehub.site)',
          Accept: method === 'HEAD' ? '*/*' : 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
          ...(init.headers || {}),
        },
      });

      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get('location');
        if (!location) {
          return { ok: false, status: res.status, finalUrl: check.url.toString(), contentType: '', body: '', redirects, error: 'Redirect missing Location header.' };
        }
        currentUrl = new URL(location, check.url).toString();
        redirects += 1;
        continue;
      }

      const contentType = res.headers.get('content-type') || '';
      let body = '';
      if (method === 'GET' && res.body) {
        const reader = res.body.getReader();
        const chunks: Uint8Array[] = [];
        let total = 0;
        while (total < maxBytes) {
          const { done, value } = await reader.read();
          if (done || !value) break;
          const remaining = maxBytes - total;
          chunks.push(value.byteLength > remaining ? value.subarray(0, remaining) : value);
          total += Math.min(value.byteLength, remaining);
        }
        try { await reader.cancel(); } catch {}
        body = Buffer.concat(chunks).toString('utf8');
      }

      return {
        ok: res.status >= 200 && res.status < 400,
        status: res.status,
        finalUrl: check.url.toString(),
        contentType,
        body,
        redirects,
      };
    } catch (err) {
      const msg = err instanceof Error ? (err.name === 'AbortError' ? 'Request timed out' : err.message) : 'Network error';
      return { ok: false, status: 0, finalUrl: currentUrl, contentType: '', body: '', redirects, error: msg };
    } finally {
      clearTimeout(timer);
    }
  }

  return { ok: false, status: 0, finalUrl: currentUrl, contentType: '', body: '', redirects, error: 'Too many redirects.' };
}

export function sanitizeHref(input?: string | null): string {
  if (!input) return '';
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (/[\\\u0000-\u001f]/.test(trimmed)) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const u = new URL(trimmed);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
  } catch {
    return '';
  }
  return '';
}
