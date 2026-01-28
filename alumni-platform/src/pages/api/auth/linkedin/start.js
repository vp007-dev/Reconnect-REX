export default async function handler(req, res) {
  try {
    const clientId = process.env.LINKEDIN_CLIENT_ID;
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const redirectUri = encodeURIComponent(`${baseUrl}/api/auth/linkedin/callback`);
    const scope = encodeURIComponent('r_liteprofile r_emailaddress');

    if (!clientId) return res.status(400).send('Missing LINKEDIN_CLIENT_ID');

    const url = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}&state=${Date.now()}`;
    res.writeHead(302, { Location: url });
    res.end();
  } catch (e) {
    res.status(500).json({ error: 'LinkedIn start failed', details: String(e) });
  }
}
