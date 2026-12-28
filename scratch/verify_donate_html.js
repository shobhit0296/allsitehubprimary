async function verify() {
  const [donateRes, supportRes] = await Promise.all([
    fetch('http://localhost:3000/donate'),
    fetch('http://localhost:3000/support')
  ]);

  const donateHtml = await donateRes.text();
  const supportHtml = await supportRes.text();

  console.log('--- DONATE PAGE VERIFICATION ---');
  console.log('Status:', donateRes.status);
  console.log('Has Buy Me a Coffee:', donateHtml.includes('Buy Me a Coffee'));
  console.log('Has Ko-fi:', donateHtml.includes('Ko-fi'));
  console.log('Has Preset $3, $5, $15, $30:', donateHtml.includes('$3') && donateHtml.includes('$5') && donateHtml.includes('$15') && donateHtml.includes('$30'));
  console.log('Has Zero-Ad CSS shield:', donateHtml.includes('Strict Zero-Ad Shield'));
  console.log('Has donate-ad-guard:', donateHtml.includes('donate-ad-guard'));

  console.log('--- SUPPORT PAGE VERIFICATION ---');
  console.log('Status:', supportRes.status);
  console.log('Has #donate section:', supportHtml.includes('id="donate"'));
  console.log('Has Buy Me a Coffee in Support:', supportHtml.includes('Buy Me a Coffee'));
  console.log('Has Ko-fi in Support:', supportHtml.includes('Ko-fi'));
  console.log('Has Zero-Ad CSS shield in Support:', supportHtml.includes('Strict Zero-Ad Shield'));
}

verify().catch(console.error);
