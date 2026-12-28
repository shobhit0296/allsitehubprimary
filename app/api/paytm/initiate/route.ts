import { NextResponse } from 'next/server';
import { initiatePaytmTransaction, getPaytmConfig } from '@/lib/paytm';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { amount } = body;

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount < 1) {
      return NextResponse.json({ error: 'Valid amount (min ₹1) is required' }, { status: 400 });
    }

    const orderId = `ASH_${Date.now()}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const custId = `USER_${Date.now()}`;
    
    // Determine public callback URL
    const callbackUrl = 'https://www.allsitehub.site/api/paytm/callback';

    const result = await initiatePaytmTransaction({
      orderId,
      amount: parsedAmount,
      custId,
      callbackUrl,
    });

    const config = getPaytmConfig();

    return NextResponse.json({
      success: true,
      orderId,
      amount: parsedAmount,
      mid: config.mid,
      env: config.env,
      txnToken: result.txnToken,
      isInitiated: result.isSuccess,
      resultInfo: result.resultInfo,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error('[API /api/paytm/initiate] Error:', err);
    return NextResponse.json({ error: 'Failed to initiate Paytm transaction', details: errorMsg }, { status: 500 });
  }
}
