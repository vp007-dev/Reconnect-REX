export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  try {
    const { email } = req.body || {};
    if (!email || !email.includes('@')) return res.status(400).json({ error: 'Invalid email' });

    const allowed = (process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAINS || 'edu,ac.in,pu.edu.in,sharda.ac.in')
      .split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    const domain = email.split('@')[1].toLowerCase();
    const domainOk = allowed.some(s => domain.endsWith(s));
    if (!domainOk) return res.status(400).json({ error: 'Email domain not allowed' });

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    // For demo, store code in a short-lived cookie (5 min)
    res.setHeader('Set-Cookie', `otp_code=${code}; Path=/; Max-Age=300; HttpOnly; SameSite=Lax`);
    // In production, send via email provider instead of returning the code
    return res.status(200).json({ sent: true, demo_code: code });
  } catch (e) {
    return res.status(500).json({ error: 'Send failed', details: String(e) });
  }
}
