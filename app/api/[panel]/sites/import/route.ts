import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest, isPanelSegment } from '@/lib/admin-auth';
import { generateId, readDB, writeDB } from '@/lib/db';
import type { Site } from '@/lib/data';
import { normalizeDomain } from '@/lib/siteConfig';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ panel: string }> };

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else cur += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

export async function POST(req: NextRequest, { params }: Params) {
  const { panel } = await params;
  if (!isPanelSegment(panel)) return new NextResponse(null, { status: 404 });
  if (!isAdminRequest(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as {
    format?: 'json' | 'csv';
    content?: string;
    defaultHidden?: boolean;
  };

  if (!body.content || typeof body.content !== 'string') {
    return NextResponse.json({ error: 'Import payload is required.' }, { status: 400 });
  }

  let rows: Array<Partial<Site>> = [];
  if (body.format === 'csv') {
    const lines = body.content.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) return NextResponse.json({ error: 'CSV must have a header row and at least one data row.' }, { status: 400 });
    const headers = parseCsvLine(lines[0]).map(h => h.toLowerCase());
    rows = lines.slice(1, 201).map(line => {
      const cols = parseCsvLine(line);
      const get = (keys: string[]) => {
        const idx = headers.findIndex(h => keys.includes(h));
        return idx >= 0 ? cols[idx] || '' : '';
      };
      return {
        name: get(['name', 'title']),
        url: get(['url', 'link']),
        category: get(['category']),
        description: get(['description', 'desc']),
        domain: get(['domain']),
      };
    });
  } else {
    try {
      const parsed = JSON.parse(body.content);
      rows = Array.isArray(parsed) ? parsed.slice(0, 200) : Array.isArray(parsed?.sites) ? parsed.sites.slice(0, 200) : [];
    } catch {
      return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
    }
  }

  const db = await readDB({ bypassCache: true });
  const existingDomains = new Set(db.sites.map(s => normalizeDomain(s.domain || s.url)));
  const defaultCat = db.settings?.defaultCategory || db.categories[0] || 'Movies & Shows';
  const defaultHidden = body.defaultHidden !== undefined ? body.defaultHidden : db.settings?.defaultListingStatus === 'hidden';

  let added = 0;
  let skippedDuplicates = 0;
  let skippedInvalid = 0;
  const addedNames: string[] = [];

  for (const row of rows) {
    const name = String(row.name || '').trim().slice(0, 80);
    let url = String(row.url || '').trim();
    if (!name || !url) {
      skippedInvalid++;
      continue;
    }
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
    try {
      const u = new URL(url);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') {
        skippedInvalid++;
        continue;
      }
      url = u.toString();
    } catch {
      skippedInvalid++;
      continue;
    }

    const domain = normalizeDomain(row.domain || url);
    if (!domain || existingDomains.has(domain)) {
      skippedDuplicates++;
      continue;
    }

    const category = String(row.category || defaultCat).trim() || defaultCat;
    if (!db.categories.some(c => c.toLowerCase() === category.toLowerCase())) {
      db.categories.push(category);
    }
    const maxOrder = db.sites.reduce((m, s) => (s.category === category ? Math.max(m, s.order ?? 0) : m), -1);

    db.sites.push({
      id: generateId(),
      name,
      url,
      domain,
      category,
      regions: Array.isArray(row.regions) && row.regions.length > 0 ? row.regions.map(String) : ['Global'],
      tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
      isTrusted: Boolean(row.isTrusted),
      isNew: Boolean(row.isNew ?? true),
      isFeatured: Boolean(row.isFeatured),
      isDownload: Boolean(row.isDownload),
      isAdsFree: Boolean(row.isAdsFree),
      description: String(row.description || '').trim().slice(0, 300),
      faviconUrl: row.faviconUrl ? String(row.faviconUrl).trim() : undefined,
      addedAt: Date.now(),
      order: maxOrder + 1,
      ...(defaultHidden ? { isHidden: true } : {}),
    });
    existingDomains.add(domain);
    added++;
    addedNames.push(name);
  }

  if (added > 0) {
    await writeDB(db);
  }

  return NextResponse.json({ success: true, added, skippedDuplicates, skippedInvalid, addedNames });
}
