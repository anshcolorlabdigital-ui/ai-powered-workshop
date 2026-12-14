/**
 * AI POWER ALBUM Designing Software — Free Gmail Mailer (Google Apps Script)
 * 
 * सेटअप करने की विधि (100% फ्री — ₹0 खर्च):
 * 1. https://script.google.com खोलें (अपने Gmail अकाउंट से लॉगिन करें)।
 * 2. "New project" पर क्लिक करें।
 * 3. पूरा पुराना कोड हटाकर नीचे दिया गया पूरा कोड पेस्ट करें और Save करें।
 * 4. ऊपर दाईं तरफ "Deploy" -> "New deployment" पर क्लिक करें।
 * 5. Type में "Web app" चुनें:
 *    - Execute as: Me (आपका ईमेल)
 *    - Who has access: Anyone (सभी के लिए)
 * 6. "Deploy" पर क्लिक करें (पहली बार Gmail अनुमति "Allow" करें)।
 * 7. मिलने वाले "Web app URL" को कॉपी करें और अपने सॉफ्टवेयर के
 *    ADMIN -> लिंक व बैकअप -> "फ्री ईमेल स्क्रिप्ट URL" में पेस्ट करके सेव करें।
 */

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var data = JSON.parse(raw);

    var toEmail = String(data.to || '').trim();
    var userName = String(data.name || 'ग्राहक').trim();
    var userId = String(data.userId || '').trim();
    var password = String(data.password || '').trim();
    var mailType = String(data.type || 'forgot_password');
    var company = String(data.company || 'AI POWER ALBUM (SD ALBUM / ANSH LAB)');

    if (!toEmail || toEmail.indexOf('@') === -1) {
      return jsonResponse({ ok: false, error: 'अमान्य ईमेल आईडी' });
    }

    var subject = '';
    var titleText = '';
    var introText = '';

    if (mailType === 'welcome_registration') {
      subject = 'AI POWER ALBUM — वर्कशॉप रजिस्ट्रेशन व लॉगिन पासवर्ड';
      titleText = 'वर्कशॉप रजिस्ट्रेशन कन्फर्मेशन';
      introText = 'AI POWER ALBUM वर्कशॉप में आपका रजिस्ट्रेशन सफल रहा। सॉफ्टवेयर द्वारा तैयार आपका पोर्टल लॉगिन विवरण नीचे दिया गया है:';
    } else {
      subject = 'AI POWER ALBUM — आपका पोर्टल लॉगिन पासवर्ड';
      titleText = 'पासवर्ड सहायता (Forgot Password)';
      introText = 'आपके अनुरोध पर आपका पोर्टल यूज़र आईडी और पासवर्ड नीचे भेजा जा रहा है:';
    }

    var htmlBody =
      '<div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; border: 2px solid #113b94; border-radius: 8px; overflow: hidden;">' +
        '<div style="background: #113b94; color: #ffffff; padding: 16px; text-align: center;">' +
          '<h2 style="margin: 0;">AI POWER ALBUM</h2>' +
          '<div style="font-size: 13px; margin-top: 4px;">Designing Software — SD ALBUM / ANSH LAB</div>' +
        '</div>' +
        '<div style="padding: 20px; color: #1b222c; line-height: 1.6;">' +
          '<h3 style="color: #c92a2a; margin-top: 0;">' + escapeXml(titleText) + '</h3>' +
          '<p>नमस्ते <strong>' + escapeXml(userName) + '</strong> जी,</p>' +
          '<p>' + escapeXml(introText) + '</p>' +
          '<div style="background: #f0f6ff; border: 1.5px dashed #113b94; border-radius: 6px; padding: 14px; margin: 14px 0;">' +
            '<div><strong>यूज़र आईडी (User ID):</strong> <span style="font-size: 16px; color: #113b94;">' + escapeXml(userId) + '</span></div>' +
            '<div style="margin-top: 6px;"><strong>पासवर्ड (Password/PIN):</strong> <span style="font-size: 18px; font-weight: bold; color: #c92a2a;">' + escapeXml(password) + '</span></div>' +
          '</div>' +
          '<p style="font-size: 13px; color: #555;">लॉगिन करने के बाद आप "यूज़र पोर्टल" में जाकर अपना पासवर्ड कभी भी बदल सकते हैं।</p>' +
          '<hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />' +
          '<div style="font-size: 12px; color: #64748b;">सधन्यवाद,<br/>' + escapeXml(company) + '</div>' +
        '</div>' +
      '</div>';

    MailApp.sendEmail({
      to: toEmail,
      subject: subject,
      htmlBody: htmlBody
    });

    return jsonResponse({ ok: true, message: 'Email sent' });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doGet() {
  return jsonResponse({ ok: true, service: 'AI Power Album Mailer Active' });
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
