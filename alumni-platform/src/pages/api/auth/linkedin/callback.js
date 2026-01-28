export default async function handler(req, res) {
  try {
    const code = req.query.code;
    const state = req.query.state;
    const clientId = process.env.LINKEDIN_CLIENT_ID;
    const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const redirectUri = `${baseUrl}/api/auth/linkedin/callback`;

    if (!code) return res.status(400).send('Missing code');
    if (!clientId || !clientSecret) return res.status(400).send('Missing LINKEDIN_CLIENT_ID/SECRET');

    // Exchange code for access token
    const tokenResp = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: clientSecret,
      })
    });
    const tokenData = await tokenResp.json();
    if (!tokenResp.ok) {
      return res.status(400).send(`Token error: ${JSON.stringify(tokenData)}`);
    }
    const accessToken = tokenData.access_token;

    // Fetch basic profile
    const meResp = await fetch('https://api.linkedin.com/v2/me?projection=(id,localizedFirstName,localizedLastName,headline,profilePicture(displayImage~:playableStreams))', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const me = await meResp.json();

    // Fetch email
    const emailResp = await fetch('https://api.linkedin.com/v2/emailAddress?q=members&projection=(elements*(handle~))', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const emailData = await emailResp.json();
    const email = emailData?.elements?.[0]?.['handle~']?.emailAddress || null;

    const rawProfile = {
      source: 'linkedin',
      id: me?.id,
      firstName: me?.localizedFirstName,
      lastName: me?.localizedLastName,
      headline: me?.headline || null,
      email,
      picture: me?.profilePicture?.['displayImage~']?.elements?.slice(-1)?.[0]?.identifiers?.[0]?.identifier || null
    };

    // Send to opener (popup flow) and close
    res.setHeader('Content-Type', 'text/html');
    res.status(200).send(`<!doctype html><html><body>
      <script>
        (function(){
          const data = ${JSON.stringify(rawProfile)};
          if (window.opener) {
            window.opener.postMessage({ type: 'linkedin_profile', profile: data }, '*');
            window.close();
          } else {
            document.write('LinkedIn profile fetched. Please return to the app.');
          }
        })();
      </script>
    </body></html>`);
  } catch (e) {
    res.status(500).send('LinkedIn callback failed: ' + String(e));
  }
}
