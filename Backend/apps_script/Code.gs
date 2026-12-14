function doPost(event) {
  try {
    const data = JSON.parse(event.postData.contents || '{}');
    const expectedSecret = PropertiesService.getScriptProperties().getProperty('APP_SCRIPT_SECRET');
    if (!expectedSecret || !data.secret || data.secret !== expectedSecret) {
      return jsonResponse({ success: false, error: 'Unauthorized request.' });
    }

    if (data.action === 'send_otp') {
      sendOtp(data);
    } else if (data.action === 'contact') {
      sendContact(data);
    } else {
      return jsonResponse({ success: false, error: 'Unsupported action.' });
    }
    return jsonResponse({ success: true });
  } catch (error) {
    console.error(error);
    return jsonResponse({ success: false, error: 'Email delivery failed.' });
  }
}

function sendOtp(data) {
  const email = requireText(data.email, 'email', 254);
  const otp = requireText(data.otp, 'otp', 6);
  const name = escapeHtml(String(data.name || 'there').slice(0, 100));
  const isReset = data.purpose === 'password_reset';
  const subject = isReset ? 'Your KBTech password reset code' : 'Verify your KBTech account';
  const purposeText = isReset ? 'reset your password' : 'verify your email address';
  const body = 'Hello ' + (name || 'there') + ',\n\nYour KBTech verification code is: ' + otp +
    '\n\nUse this code to ' + purposeText + '. It expires in 10 minutes. If you did not request this, you can ignore this email.';
  const htmlBody = '<p>Hello ' + (name || 'there') + ',</p><p>Your KBTech verification code is:</p>' +
    '<p style="font-size:28px;font-weight:bold;letter-spacing:6px">' + otp + '</p>' +
    '<p>Use this code to ' + purposeText + '. It expires in 10 minutes. If you did not request this, you can ignore this email.</p>';
  MailApp.sendEmail({ to: email, subject: subject, body: body, htmlBody: htmlBody, name: 'KBTech' });
}

function sendContact(data) {
  const name = requireText(data.name, 'name', 100);
  const email = requireText(data.email, 'email', 254);
  const phone = String(data.phone || '').slice(0, 30);
  const topic = requireText(data.topic, 'topic', 100);
  const message = requireText(data.message, 'message', 3000);
  const adminEmail = requireText(data.admin_email, 'admin_email', 254);
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone || 'Not provided');
  const safeTopic = escapeHtml(topic);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br>');
  const subject = '[KBTech Contact] ' + topic + ' - ' + name;

  MailApp.sendEmail({
    to: adminEmail,
    replyTo: email,
    subject: subject,
    body: 'New contact form submission\n\nName: ' + name + '\nEmail: ' + email +
      '\nPhone: ' + (phone || 'Not provided') + '\nTopic: ' + topic + '\n\n' + message,
    htmlBody: '<h2>New contact form submission</h2><p><b>Name:</b> ' + safeName +
      '<br><b>Email:</b> ' + safeEmail + '<br><b>Phone:</b> ' + safePhone +
      '<br><b>Topic:</b> ' + safeTopic + '</p><p>' + safeMessage + '</p>',
    name: 'KBTech Website'
  });

  MailApp.sendEmail({
    to: email,
    subject: 'We received your message - KBTech',
    body: 'Hello ' + name + ',\n\nThank you for contacting KBTech about "' + topic +
      '". We have received your message and our team will follow up if a reply is needed.\n\nKBTech Team',
    htmlBody: '<p>Hello ' + safeName + ',</p><p>Thank you for contacting KBTech about <b>' +
      safeTopic + '</b>. We have received your message and our team will follow up if a reply is needed.</p><p>KBTech Team</p>',
    name: 'KBTech'
  });
}

function requireText(value, field, maxLength) {
  const text = String(value || '').trim();
  if (!text || text.length > maxLength) {
    throw new Error('Invalid ' + field + '.');
  }
  return text;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (character) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[character];
  });
}

function jsonResponse(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
