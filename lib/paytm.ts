import PaytmChecksum from 'paytmchecksum';

export interface PaytmConfig {
  mid: string;
  merchantKey: string;
  website: string;
  env: 'STAGE' | 'PROD';
}

export function getPaytmConfig(): PaytmConfig {
  const mid = process.env.PAYTM_MID || 'OoAqLP19290506398549';
  const merchantKey = process.env.PAYTM_MERCHANT_KEY;
  if (!merchantKey) throw new Error('Payment service unavailable');
  const website = process.env.PAYTM_WEBSITE || (process.env.PAYTM_ENV === 'PROD' ? 'DEFAULT' : 'WEBSTAGING');
  const env = (process.env.PAYTM_ENV === 'PROD' ? 'PROD' : 'STAGE') as 'STAGE' | 'PROD';

  return { mid, merchantKey, website, env };
}

export function getPaytmBaseUrl(env: 'STAGE' | 'PROD'): string {
  return env === 'PROD'
    ? 'https://securegw.paytm.in'
    : 'https://securegw-stage.paytm.in';
}

/**
 * Initiates a transaction on Paytm Payment Gateway to obtain a txnToken
 */
export async function initiatePaytmTransaction({
  orderId,
  amount,
  custId,
  callbackUrl,
}: {
  orderId: string;
  amount: number;
  custId: string;
  callbackUrl: string;
}) {
  const config = getPaytmConfig();
  const baseUrl = getPaytmBaseUrl(config.env);

  const body = {
    requestType: 'Payment',
    mid: config.mid,
    websiteName: config.website,
    orderId,
    callbackUrl,
    txnAmount: {
      value: Number(amount).toFixed(2),
      currency: 'INR',
    },
    userInfo: {
      custId: custId || `CUST_${Date.now()}`,
    },
  };

  const bodyString = JSON.stringify(body);
  const signature = await PaytmChecksum.generateSignature(bodyString, config.merchantKey);

  const payload = {
    body,
    head: { signature },
  };

  const endpoint = `${baseUrl}/theia/api/v1/initiateTransaction?mid=${config.mid}&orderId=${orderId}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  return {
    config,
    response: data,
    txnToken: data?.body?.txnToken || null,
    isSuccess: data?.body?.resultInfo?.resultStatus === 'S',
    resultInfo: data?.body?.resultInfo || null,
  };
}

/**
 * Checks transaction status directly with Paytm
 */
export async function getPaytmTransactionStatus(orderId: string) {
  const config = getPaytmConfig();
  const baseUrl = getPaytmBaseUrl(config.env);

  const body = {
    mid: config.mid,
    orderId,
  };

  const bodyString = JSON.stringify(body);
  const signature = await PaytmChecksum.generateSignature(bodyString, config.merchantKey);

  const payload = {
    body,
    head: { signature },
  };

  const endpoint = `${baseUrl}/v3/order/status`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  return {
    status: data?.body?.resultInfo?.resultStatus, // 'TXN_SUCCESS', 'TXN_FAILURE', 'PENDING'
    resultMsg: data?.body?.resultInfo?.resultMsg,
    txnId: data?.body?.txnId,
    bankTxnId: data?.body?.bankTxnId,
    orderId: data?.body?.orderId,
    txnAmount: data?.body?.txnAmount,
    paymentMode: data?.body?.paymentMode,
    txnDate: data?.body?.txnDate,
    raw: data,
  };
}
