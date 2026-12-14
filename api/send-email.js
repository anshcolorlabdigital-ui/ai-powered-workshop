// Vercel Serverless Function: /api/send-email
// Keeps BREVO_API_KEY private on the backend (reads from Vercel Environment Variables / .env)

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const apiKey = String(process.env.BREVO_API_KEY || '').trim();
  const senderEmail = String(process.env.BREVO_SENDER_EMAIL || 'anshcolorlab.digital@gmail.com').trim();
  const senderName = String(process.env.BREVO_SENDER_NAME || 'ANSH COLOR LAB - AI POWER ALBUM').trim();

  if (!apiKey || apiKey === 'YOUR_BREVO_V3_API_KEY_HERE') {
    return res.status(500).json({
      ok: false,
      error: 'BREVO_API_KEY is missing in Vercel Environment Variables'
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (e) {
      return res.status(400).json({ ok: false, error: 'Invalid JSON body' });
    }
  }
  body = body || {};

  const toEmail = String(body.email || body.to || '').trim();
  const userName = String(body.name || 'सदस्य').trim();
  const userId = String(body.userId || '').trim();
  const pin = String(body.pin || body.password || '').trim();
  const mailType = String(body.type || 'forgot').toLowerCase();
  const companyName = String(body.companyName || body.company || senderName).trim();
  const workshopTitle = String(body.workshopTitle || '').trim();
  const workshopDate = String(body.workshopDate || '').trim();
  const workshopVenue = String(body.workshopVenue || '').trim();
  const customMessage = String(body.customMessage || '').trim();

  if (!toEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) {
    return res.status(400).json({ ok: false, error: 'अमान्य ईमेल आईडी (Invalid recipient email)' });
  }

  let subject = 'AI POWER ALBUM — आपका पोर्टल लॉगिन पासवर्ड';
  let titleText = 'पासवर्ड सहायता (Forgot Password)';
  let introText = 'आपके अनुरोध पर आपका पोर्टल यूज़र आईडी और पासवर्ड नीचे भेजा जा रहा है:';

  if (mailType === 'welcome' || mailType === 'welcome_registration') {
    subject = 'AI POWER ALBUM — वर्कशॉप रजिस्ट्रेशन व लॉगिन पासवर्ड';
    titleText = 'वर्कशॉप रजिस्ट्रेशन कन्फर्मेशन';
    introText = 'AI POWER ALBUM वर्कशॉप में आपका रजिस्ट्रेशन सफल रहा। आपका पोर्टल लॉगिन विवरण नीचे दिया गया है:';
  } else if (mailType === 'test') {
    subject = 'AI POWER ALBUM — Brevo ईमेल टेस्ट सफल';
    titleText = 'टेस्ट ईमेल कन्फर्मेशन';
    introText = 'बधाई हो! आपका Brevo ईमेल सिस्टम सही तरीके से काम कर रहा है।';
  }

  const wsBlock =
    workshopTitle || workshopDate || workshopVenue
      ? '<div style="background:#fffbeb;border:1px solid #f59e0b;border-radius:6px;padding:12px;margin:12px 0;font-size:13.5px;">' +
        (workshopTitle ? '<div><strong>प्रोग्राम:</strong> ' + escapeHtml(workshopTitle) + '</div>' : '') +
        (workshopDate ? '<div><strong>दिनांक व समय:</strong> ' + escapeHtml(workshopDate) + '</div>' : '') +
        (workshopVenue ? '<div><strong>स्थान:</strong> ' + escapeHtml(workshopVenue) + '</div>' : '') +
        '</div>'
      : '';

  const credsBlock =
    userId || pin
      ? '<div style="background:#f0f6ff;border:1.5px dashed #113b94;border-radius:6px;padding:14px;margin:14px 0;">' +
        (userId ? '<div><strong>यूज़र आईडी (User ID):</strong> <span style="font-size:16px;color:#113b94;">' + escapeHtml(userId) + '</span></div>' : '') +
        (pin ? '<div style="margin-top:6px;"><strong>पासवर्ड (Password / PIN):</strong> <span style="font-size:18px;font-weight:bold;color:#c92a2a;">' + escapeHtml(pin) + '</span></div>' : '') +
        '</div>'
      : '';

  const customBlock = customMessage
    ? '<div style="background:#f8fafc;border-left:4px solid #113b94;padding:10px 12px;margin:12px 0;white-space:pre-line;font-size:13.5px;">' +
      escapeHtml(customMessage) +
      '</div>'
    : '';

  const htmlContent =
    '<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:2px solid #113b94;border-radius:8px;overflow:hidden;">' +
    '<div style="background:#113b94;color:#ffffff;padding:16px;text-align:center;">' +
    '<h2 style="margin:0;">AI POWER ALBUM</h2>' +
    '<div style="font-size:13px;margin-top:4px;">Designing Software — SD ALBUM / ANSH COLOR LAB</div>' +
    '</div>' +
    '<div style="padding:20px;color:#1b222c;line-height:1.6;">' +
    '<h3 style="color:#c92a2a;margin-top:0;">' + escapeHtml(titleText) + '</h3>' +
    '<p>नमस्ते <strong>' + escapeHtml(userName) + '</strong> जी,</p>' +
    '<p>' + escapeHtml(introText) + '</p>' +
    wsBlock +
    credsBlock +
    customBlock +
    '<p style="font-size:13px;color:#555;">लॉगिन करने के बाद आप "मेरा यूज़र / माय पोर्टल" में जाकर अपना पासवर्ड कभी भी बदल सकते हैं।</p>' +
    '<hr style="border:none;border-top:1px solid #e2e8f0;margin:16px 0;" />' +
    '<div style="font-size:12px;color:#64748b;">सधन्यवाद,<br/>' + escapeHtml(companyName) + '</div>' +
    '</div>' +
    '</div>';

  try {
    const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': apiKey
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: toEmail, name: userName }],
        subject,
        htmlContent
      })
    });

    const data = await brevoRes.json().catch(() => ({}));
    if (!brevoRes.ok) {
      return res.status(brevoRes.status).json({
        ok: false,
        error: data.message || data.code || 'Brevo API error (' + brevoRes.status + ')'
      });
    }

    return res.status(200).json({
      ok: true,
      messageId: data.messageId || '',
      message: 'Email sent via Brevo'
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: String(err && err.message ? err.message : err)
    });
  }
};
