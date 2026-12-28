import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { readDB, writeDB, publicDonations, type Donation } from '@/lib/db';
import { TELEGRAM_BOT_TOKEN } from '@/lib/telegram';

export const dynamic = 'force-static';
export const revalidate = 86400;

export async function GET() {
  try {
    const db = await readDB();
    const donations = publicDonations(db.donations);
    return NextResponse.json(
      { donations },
      {
        headers: {
          'Cache-Control': 'public, max-age=300, s-maxage=86400, stale-while-revalidate=604800',
          'CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
          'Cloudflare-CDN-Cache-Control': 'public, max-age=2592000, stale-while-revalidate=2592000',
        },
      }
    );
  } catch (err) {
    console.error('[API /api/donations] Error:', err);
    return NextResponse.json({ error: 'Failed to fetch donations' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const secret = process.env.ADMIN_SESSION_SECRET?.trim();
    if (!secret) return NextResponse.json({ error: 'Unavailable' }, { status: 503 });
    const sign = (id: string) => createHmac('sha256', secret).update('donation:' + id).digest('hex');
    const body = await req.json();
    if (!body || typeof body !== 'object' || Array.isArray(body) ||
        Object.entries(body).some(([key, value]) => {
          if (key === 'amount') return typeof value !== 'string' && typeof value !== 'number';
          if (typeof value !== 'string') return true;
          if (key === 'screenshot') return value.length > 7000000 || !/^data:image\/(png|jpeg|webp);base64,/i.test(value);
          return value.length > 500;
        })) return NextResponse.json({ error: 'Invalid submission' }, { status: 400 });
    const { id, name, amount, currency, message, platform, email, whatsapp, utr, screenshot, status } = body;

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || (status && !['pending_verification', 'details_submitted'].includes(status))) {
      return NextResponse.json({ error: 'Valid amount is required' }, { status: 400 });
    }

    const db = await readDB();
    if (!Array.isArray(db.donations)) {
      db.donations = [];
    }

    // If an ID is provided and exists in DB, update it in place
    if (id) {
      if (!/^[a-f0-9]{64}$/.test(body.editToken ?? '') ||
          !timingSafeEqual(Buffer.from(body.editToken), Buffer.from(sign(id)))) {
        return NextResponse.json({ error: 'Invalid submission' }, { status: 403 });
      }
      const idx = db.donations.findIndex((d) => d.id === id);
      if (idx < 0 || db.donations[idx].status !== 'pending_verification' ||
          Date.now() - (db.donations[idx].createdAt ?? 0) > 3600000) {
        return NextResponse.json({ error: 'Submission expired' }, { status: 409 });
      } else {
        db.donations[idx] = {
          ...db.donations[idx],
          name: name ? String(name).trim() : db.donations[idx].name,
          amount: parsedAmount,
          currency: currency || db.donations[idx].currency || 'INR',
          platform: platform || db.donations[idx].platform,
          message: message !== undefined ? String(message).trim() : db.donations[idx].message,
          email: email ? String(email).trim() : db.donations[idx].email,
          whatsapp: whatsapp ? String(whatsapp).trim() : db.donations[idx].whatsapp,
          utr: utr ? String(utr).trim() : db.donations[idx].utr,
          screenshot: screenshot || db.donations[idx].screenshot,
          status: 'details_submitted',
        };
        await writeDB(db, { skipRevalidate: true, skipCloudflarePurge: true });
        return NextResponse.json({ success: true, donation: { id } });
      }
    }

    const newDonation: Donation = {
      id: 'DON_' + randomUUID(),
      name: (name && String(name).trim()) || 'Supporter (Verification Pending)',
      amount: parsedAmount,
      currency: currency || 'INR',
      platform: platform || 'Paytm Business UPI',
      message: message || 'Initiated via payment modal',
      email: email ? String(email).trim() : undefined,
      whatsapp: whatsapp ? String(whatsapp).trim() : undefined,
      utr: utr ? String(utr).trim() : undefined,
      screenshot: screenshot || undefined,
      status: status || 'pending_verification',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      createdAt: Date.now(),
    };

    db.donations = [newDonation, ...db.donations];
    await writeDB(db, { skipRevalidate: true, skipCloudflarePurge: true });

    // Optional Telegram notification to admin if token available
    if (TELEGRAM_BOT_TOKEN && (newDonation.email || newDonation.whatsapp || newDonation.utr || newDonation.name)) {
      try {
        const text = `🎉 *New Donation Activity Recorded!*\n\n` +
          `💰 *Amount:* ${newDonation.currency === 'USD' ? '$' : '₹'}${parsedAmount}\n` +
          `👤 *Name:* ${newDonation.name}\n` +
          `💳 *Platform:* ${newDonation.platform}\n` +
          (newDonation.whatsapp ? `📱 *Contact:* \`${newDonation.whatsapp}\`\n` : '') +
          (newDonation.status ? `🚦 *Status:* \`${newDonation.status}\`\n` : '') +
          `🕒 *Time:* ${new Date().toLocaleString('en-IN')}`;

        const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
        if (adminChatId) {
          fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: adminChatId,
              text,
              parse_mode: 'Markdown',
            }),
          }).catch(() => {});
        }
      } catch {
        // Ignore notification errors
      }
    }

    return NextResponse.json({ success: true, donation: { id: newDonation.id }, editToken: sign(newDonation.id) });
  } catch (err) {
    console.error('[API /api/donations POST] Error:', err);
    return NextResponse.json({ error: 'Failed to record donation' }, { status: 500 });
  }
}
