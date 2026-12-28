import { NextResponse } from 'next/server';
import { getPaytmTransactionStatus } from '@/lib/paytm';
import { readDB, writeDB, type Donation } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get('orderId');

    if (!orderId) {
      return NextResponse.json({ error: 'orderId is required' }, { status: 400 });
    }

    const txn = await getPaytmTransactionStatus(orderId);

    // If transaction succeeded, record it in database if not already present
    if (txn.status === 'TXN_SUCCESS') {
      try {
        const db = await readDB();
        const existing = (db.donations || []).find((d) => d.id === orderId);

        if (!existing) {
          const newDonation: Donation = {
            id: orderId,
            name: 'Community Supporter',
            amount: Number(txn.txnAmount) || 100,
            currency: 'INR',
            platform: 'Paytm Business (Verified)',
            message: `Verified Txn ID: ${txn.txnId || 'N/A'}`,
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            createdAt: Date.now(),
          };

          db.donations = [newDonation, ...(db.donations || [])];
          await writeDB(db);
        }
      } catch (dbErr) {
        console.error('[API /api/paytm/status] Failed to save donation to DB:', dbErr);
      }
    }

    return NextResponse.json({
      orderId,
      status: txn.status, // 'TXN_SUCCESS' | 'TXN_FAILURE' | 'PENDING'
      verified: txn.status === 'TXN_SUCCESS',
      amount: txn.txnAmount,
      txnId: txn.txnId,
      bankTxnId: txn.bankTxnId,
      paymentMode: txn.paymentMode,
      txnDate: txn.txnDate,
      message: txn.resultMsg,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error('[API /api/paytm/status] Error:', err);
    return NextResponse.json({ error: 'Failed to check transaction status', details: errorMsg }, { status: 500 });
  }
}
