export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  try {
    const { code } = req.body || {};
    const cookies = (req.headers.cookie || '').split(';').reduce((acc, kv) => { const [k,v] = kv.trim().split('='); if(k) acc[k]=v; return acc; }, {});
    const saved = cookies['otp_code'];
    if (!saved) return res.status(400).json({ error: 'No code issued' });
    if (!code || code !== saved) return res.status(400).json({ error: 'Invalid code' });
    // clear cookie
    res.setHeader('Set-Cookie', 'otp_code=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax');
    return res.status(200).json({ verified: true });
  } catch (e) {
    return res.status(500).json({ error: 'Verify failed', details: String(e) });
  }
}
