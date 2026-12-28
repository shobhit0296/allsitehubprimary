import { NextResponse } from 'next/server';
import PaytmChecksum from 'paytmchecksum';
import { getPaytmConfig } from '@/lib/paytm';
import { readDB, writeDB, type Donation } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const params: Record<string, string> = {};

    formData.forEach((value, key) => {
      params[key] = String(value);
    });

    const config = getPaytmConfig();
    const checksum = params.CHECKSUMHASH || '';
    delete params.CHECKSUMHASH;

    let isValid = false;
    try {
      isValid = await PaytmChecksum.verifySignature(params, config.merchantKey, checksum);
    } catch {
      isValid = false;
    }

    const orderId = params.ORDERID || params.ORDER_ID || '';
    const status = params.STATUS || '';
    const txnAmount = Number(params.TXNAMOUNT) || 0;
    const txnId = params.TXNID || '';

    const isSuccess = isValid && status === 'TXN_SUCCESS' && params.MID === config.mid &&
      Boolean(orderId && txnId) && Number.isFinite(txnAmount) && txnAmount > 0;

    if (isSuccess) {
      try {
        const db = await readDB();
        const existing = (db.donations || []).find((d) => d.id === orderId);

        if (!existing) {
          const newDonation: Donation = {
            id: orderId,
            name: 'Community Supporter',
            amount: txnAmount,
            currency: 'INR',
            platform: 'Paytm Business (Verified)',
            message: `Txn: ${txnId}`,
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            createdAt: Date.now(),
          };

          db.donations = [newDonation, ...(db.donations || [])];
          await writeDB(db);
        }
      } catch (dbErr) {
        console.error('[API /api/paytm/callback] Database write error:', dbErr);
      }
    }

    const redirectUrl = new URL('https://www.allsitehub.site/support');
    redirectUrl.searchParams.set('status', isSuccess ? 'success' : 'failed');
    if (isSuccess) {
      redirectUrl.searchParams.set('orderId', orderId);
      redirectUrl.searchParams.set('amount', String(txnAmount));
      redirectUrl.searchParams.set('txnId', txnId);
    }
    return NextResponse.redirect(redirectUrl, { status: 303 });
  } catch (err) {
    console.error('[API /api/paytm/callback] Error:', err);
    return NextResponse.redirect('https://www.allsitehub.site/support?status=error', { status: 303 });
  }
}
