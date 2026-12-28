import { NextRequest, NextResponse } from 'next/server';
import { readDB, writeDB, generateId, Donation } from '@/lib/db';
import { isAdminRequest, isPanelSegment } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

const NOT_FOUND = () => new NextResponse(null, { status: 404 });
const UNAUTHORIZED = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

type Params = { params: Promise<{ panel: string }> };

async function guard(req: NextRequest, params: Params['params']) {
  const { panel } = await params;
  if (!isPanelSegment(panel)) return NOT_FOUND();
  if (!isAdminRequest(req)) return UNAUTHORIZED();
  return null;
}

/* GET — list all donations/supporters */
export async function GET(req: NextRequest, { params }: Params) {
  const blocked = await guard(req, params);
  if (blocked) return blocked;
  const db = await readDB();
  return NextResponse.json({ donations: db.donations || [] });
}

/* POST — add new donation entry */
export async function POST(req: NextRequest, { params }: Params) {
  const blocked = await guard(req, params);
  if (blocked) return blocked;

  try {
    const body = await req.json() as Partial<Donation>;
    const { name, amount, platform, message, date, isFeatured } = body;

    if (!name || amount === undefined || amount === null) {
      return NextResponse.json({ error: 'Name and amount are required' }, { status: 400 });
    }

    const db = await readDB();
    if (!Array.isArray(db.donations)) {
      db.donations = [];
    }

    const newDonation: Donation = {
      id: generateId(),
      name: String(name).trim(),
      amount: Number(amount) || 0,
      currency: body.currency || '$',
      platform: String(platform || 'Buy Me a Coffee').trim(),
      message: body.message ? String(message).trim() : '',
      date: date ? String(date).trim() : new Date().toISOString().split('T')[0],
      isFeatured: Boolean(isFeatured),
      status: body.status || 'approved',
      createdAt: Date.now(),
    };

    // Add to top of list
    db.donations.unshift(newDonation);
    await writeDB(db);

    return NextResponse.json({ success: true, donation: newDonation });
  } catch (err) {
    console.error('[API POST /api/[panel]/donations] Error:', err);
    return NextResponse.json({ error: 'Failed to create donation entry' }, { status: 500 });
  }
}

/* PUT — update existing donation entry */
export async function PUT(req: NextRequest, { params }: Params) {
  const blocked = await guard(req, params);
  if (blocked) return blocked;

  try {
    const body = await req.json() as Partial<Donation> & { id: string };
    const { id } = body;
    if (!id) {
      return NextResponse.json({ error: 'Missing donation id' }, { status: 400 });
    }

    const db = await readDB();
    if (!Array.isArray(db.donations)) {
      return NextResponse.json({ error: 'Donation not found' }, { status: 404 });
    }

    const idx = db.donations.findIndex(d => d.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Donation not found' }, { status: 404 });
    }

    // If declined or rejected: purge completely from database per policy
    if (body.status === 'declined' || body.status === 'rejected') {
      db.donations = db.donations.filter(d => d.id !== id);
      await writeDB(db);
      return NextResponse.json({ success: true, removed: true });
    }

    const existing = db.donations[idx];
    const updated: Donation = {
      ...existing,
      name: body.name !== undefined ? String(body.name).trim() : existing.name,
      amount: body.amount !== undefined ? (Number(body.amount) || 0) : existing.amount,
      currency: body.currency !== undefined ? body.currency : existing.currency,
      platform: body.platform !== undefined ? String(body.platform).trim() : existing.platform,
      message: body.message !== undefined ? String(body.message).trim() : existing.message,
      email: body.email !== undefined ? String(body.email).trim() : existing.email,
      whatsapp: body.whatsapp !== undefined ? String(body.whatsapp).trim() : existing.whatsapp,
      utr: body.utr !== undefined ? String(body.utr).trim() : existing.utr,
      screenshot: body.screenshot !== undefined ? body.screenshot : existing.screenshot,
      status: body.status !== undefined ? String(body.status).trim() : existing.status,
      date: body.date !== undefined ? String(body.date).trim() : existing.date,
      isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured,
    };

    db.donations[idx] = updated;
    await writeDB(db);

    return NextResponse.json({ success: true, donation: updated });
  } catch (err) {
    console.error('[API PUT /api/[panel]/donations] Error:', err);
    return NextResponse.json({ error: 'Failed to update donation' }, { status: 500 });
  }
}

/* DELETE — remove donation entry */
export async function DELETE(req: NextRequest, { params }: Params) {
  const blocked = await guard(req, params);
  if (blocked) return blocked;

  try {
    const { searchParams } = new URL(req.url);
    let id = searchParams.get('id');

    // Also support ID sent in JSON body
    if (!id) {
      try {
        const body = await req.json();
        if (body && typeof body.id === 'string') {
          id = body.id;
        }
      } catch {
        // Request may not have a body
      }
    }

    if (!id) {
      return NextResponse.json({ error: 'Missing donation id' }, { status: 400 });
    }

    const db = await readDB();
    if (!Array.isArray(db.donations)) {
      return NextResponse.json({ error: 'Donation not found' }, { status: 404 });
    }

    const initialLen = db.donations.length;
    db.donations = db.donations.filter(d => d.id !== id);

    if (db.donations.length === initialLen) {
      return NextResponse.json({ error: 'Donation not found' }, { status: 404 });
    }

    await writeDB(db);
    return NextResponse.json({ success: true, id });
  } catch (err) {
    console.error('[API DELETE /api/[panel]/donations] Error:', err);
    return NextResponse.json({ error: 'Failed to delete donation' }, { status: 500 });
  }
}
