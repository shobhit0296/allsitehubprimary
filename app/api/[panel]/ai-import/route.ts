import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest, isPanelSegment } from '@/lib/admin-auth';
import { readDB } from '@/lib/db';
import { normalizeDomain } from '@/lib/siteConfig';
import { safeFetch } from '@/lib/url-safety';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ panel: string }> };

function decodeHtml(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMeta(html: string, name: string): string {
  const re1 = new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]+content=["']([^"']+)["']`, 'i');
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["']${name}["']`, 'i');
  const m = html.match(re1) || html.match(re2);
  return m ? decodeHtml(m[1]) : '';
}

function extractTitle(html: string): string {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? decodeHtml(m[1]) : '';
}

function extractIcon(html: string, baseUrl: string): string {
  const iconRe = /<link[^>]+rel=["'][^"']*(?:apple-touch-icon|icon)[^"']*["'][^>]+href=["']([^"']+)["']/i;
  const ogImg = extractMeta(html, 'og:image');
  const match = html.match(iconRe);
  const candidate = match?.[1] || '';
  if (candidate) {
    try {
      return new URL(candidate, baseUrl).toString();
    } catch {}
  }
  if (ogImg) {
    try {
      return new URL(ogImg, baseUrl).toString();
    } catch {}
  }
  return '';
}

function suggestCategoryFromText(text: string, categories: string[]): string {
  const t = text.toLowerCase();
  const hints: Record<string, string[]> = {
    anime: ['anime', 'crunchyroll', 'subbed', 'dubbed', 'otaku', 'simulcast'],
    manga: ['manga', 'manhwa', 'webtoon', 'comic', 'chapter'],
    'live tv & sports': ['live tv', 'sports', 'cricket', 'football', 'iptv', 'match'],
    games: ['game', 'gaming', 'pc games', 'repack', 'steam', 'rom', 'iso'],
    download: ['download', 'torrent', 'mkv', 'gdrive', 'direct download'],
    apps: ['android', 'apk', 'app', 'desktop app', 'player', 'software'],
    paid: ['subscription', 'prime video', 'netflix', 'hulu', 'disney+', 'official'],
    'movies & shows': ['movie', 'film', 'tv show', 'series', 'streaming', 'watch online'],
  };
  for (const cat of categories) {
    const keys = hints[cat.toLowerCase()] || [cat.toLowerCase()];
    if (keys.some(k => t.includes(k))) return cat;
  }
  return categories[0] || 'Movies & Shows';
}

function extractTagsFromText(text: string): string[] {
  const t = text.toLowerCase();
  const tags: string[] = [];
  if (t.includes('download')) tags.push('download');
  if (t.includes('ad-free') || t.includes('ads free') || t.includes('no ads')) tags.push('ads-free');
  if (t.includes('4k') || t.includes('hd')) tags.push('hd');
  return tags;
}

export async function POST(req: NextRequest, { params }: Params) {
  const { panel } = await params;
  if (!isPanelSegment(panel)) return new NextResponse(null, { status: 404 });
  if (!isAdminRequest(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as { url?: string; useAi?: boolean };
  let rawUrl = String(body.url || '').trim();
  if (!rawUrl) return NextResponse.json({ error: 'Website URL is required.' }, { status: 400 });
  if (!/^https?:\/\//i.test(rawUrl)) rawUrl = `https://${rawUrl}`;

  const db = await readDB();
  const categories = db.categories || [];
  const fetchRes = await safeFetch(rawUrl, { method: 'GET', timeoutMs: 8000, maxBytes: 250_000 });
  const normalizedDomain = normalizeDomain(fetchRes.finalUrl || rawUrl);
  const existingDuplicate = db.sites.find(s => normalizeDomain(s.domain || s.url) === normalizedDomain);

  if (!fetchRes.ok && !fetchRes.body) {
    return NextResponse.json(
      {
        error: fetchRes.error || `Failed to fetch website (HTTP ${fetchRes.status || 'unreachable'}).`,
        duplicate: existingDuplicate ? { id: existingDuplicate.id, name: existingDuplicate.name, category: existingDuplicate.category } : null,
      },
      { status: 422 }
    );
  }

  const html = fetchRes.body || '';
  const pageTitle = extractMeta(html, 'og:title') || extractTitle(html) || normalizedDomain;
  const cleanName = pageTitle.split(/[|\-–—:]/)[0].trim().slice(0, 60) || normalizedDomain;
  const rawDesc = extractMeta(html, 'og:description') || extractMeta(html, 'description') || '';
  const logoUrl = extractIcon(html, fetchRes.finalUrl);
  const combined = `${pageTitle} ${rawDesc} ${normalizedDomain}`;
  const suggestedCategory = suggestCategoryFromText(combined, categories);
  const suggestedTags = extractTagsFromText(combined);

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const configuredProvider =
    db.settings?.aiProvider === 'openai' && openaiKey
      ? 'openai'
      : db.settings?.aiProvider === 'gemini' && geminiKey
      ? 'gemini'
      : geminiKey
      ? 'gemini'
      : openaiKey
      ? 'openai'
      : 'none';

  let aiUsed = false;
  let aiError: string | undefined;
  let aiSuggestion: { name?: string; description?: string; seoTitle?: string; category?: string; tags?: string[] } | null = null;

  if (body.useAi && configuredProvider !== 'none') {
    const prompt = [
      'Return ONLY valid JSON (no markdown fences) with keys: name, description (80-150 chars, factual), seoTitle (under 60 chars), category (choose strictly from the provided list), tags (array of max 3 short lowercase tags).',
      `Available categories: ${JSON.stringify(categories)}`,
      `URL: ${fetchRes.finalUrl}`,
      `Extracted Title: ${pageTitle}`,
      `Extracted Description: ${rawDesc}`,
    ].join('\n');

    try {
      if (configuredProvider === 'gemini' && geminiKey) {
        const model = db.settings?.aiModel?.trim() || 'gemini-2.0-flash';
        const r = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
            signal: AbortSignal.timeout(12_000),
          }
        );
        const json = (await r.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>; error?: { message?: string } };
        const txt = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const cleaned = txt.replace(/```json|```/g, '').trim();
        if (cleaned) {
          aiSuggestion = JSON.parse(cleaned);
          aiUsed = true;
        } else {
          aiError = json?.error?.message || 'Empty response from Gemini API.';
        }
      } else if (configuredProvider === 'openai' && openaiKey) {
        const model = db.settings?.aiModel?.trim() || 'gpt-4o-mini';
        const r = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openaiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.3,
          }),
          signal: AbortSignal.timeout(12_000),
        });
        const json = (await r.json()) as { choices?: Array<{ message?: { content?: string } }>; error?: { message?: string } };
        const txt = json?.choices?.[0]?.message?.content || '';
        const cleaned = txt.replace(/```json|```/g, '').trim();
        if (cleaned) {
          aiSuggestion = JSON.parse(cleaned);
          aiUsed = true;
        } else {
          aiError = json?.error?.message || 'Empty response from OpenAI API.';
        }
      }
    } catch (err) {
      aiError = err instanceof Error ? err.message : 'AI provider call failed.';
    }
  }

  return NextResponse.json({
    extracted: {
      name: (aiSuggestion?.name || cleanName).slice(0, 80),
      url: fetchRes.finalUrl,
      domain: normalizedDomain,
      description: (aiSuggestion?.description || rawDesc).slice(0, 260),
      seoTitle: (aiSuggestion?.seoTitle || pageTitle).slice(0, 70),
      faviconUrl: logoUrl,
      category:
        aiSuggestion?.category && categories.some(c => c.toLowerCase() === aiSuggestion?.category?.toLowerCase())
          ? categories.find(c => c.toLowerCase() === aiSuggestion?.category?.toLowerCase())!
          : suggestedCategory,
      tags: Array.isArray(aiSuggestion?.tags) ? aiSuggestion.tags.slice(0, 4).map(String) : suggestedTags,
    },
    duplicate: existingDuplicate
      ? { id: existingDuplicate.id, name: existingDuplicate.name, category: existingDuplicate.category }
      : null,
    httpStatus: fetchRes.status,
    aiConfigured: configuredProvider !== 'none',
    aiProvider: configuredProvider,
    aiUsed,
    aiError,
    envHint:
      configuredProvider === 'none'
        ? 'Set GEMINI_API_KEY or OPENAI_API_KEY in server environment (.env.local / Vercel env) to enable AI description & SEO generation. Metadata extraction worked directly from the live page.'
        : undefined,
  });
}
