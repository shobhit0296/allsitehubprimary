declare module 'paytmchecksum' {
  const PaytmChecksum: {
    generateSignature(body: string, key: string): Promise<string>;
    verifySignature(params: Record<string, string>, key: string, checksum: string): boolean;
  };
  export default PaytmChecksum;
}
