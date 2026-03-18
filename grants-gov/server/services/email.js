const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});

const templates = {
  welcome: (name) => ({
    subject: 'Welcome to Grants.gov',
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#003366;padding:24px;text-align:center">
        <h1 style="color:#fff;margin:0;font-size:22px">Grants.gov</h1>
        <p style="color:#adc6e8;margin:4px 0 0;font-size:13px">Find and apply for federal grants.</p>
      </div>
      <div style="padding:32px;background:#fff;border:1px solid #e5e7eb">
        <h2 style="color:#003366">Welcome, ${name}!</h2>
        <p style="color:#374151">Your Grants.gov account has been created. You can now browse available grants and submit applications.</p>
        <a href="${process.env.CLIENT_URL}/dashboard" style="display:inline-block;background:#003366;color:#fff;padding:12px 24px;text-decoration:none;border-radius:4px;margin-top:16px">Go to Dashboard</a>
      </div>
      <div style="padding:16px;text-align:center;color:#9ca3af;font-size:12px">
        <p>U.S. Department of Health & Human Services</p>
      </div>
    </div>`
  }),
  submitted: (name, grantTitle, refNum) => ({
    subject: `Application Received – ${grantTitle}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#003366;padding:24px;text-align:center">
        <h1 style="color:#fff;margin:0;font-size:22px">Grants.gov</h1>
      </div>
      <div style="padding:32px;background:#fff;border:1px solid #e5e7eb">
        <h2 style="color:#003366">Application Submitted</h2>
        <p style="color:#374151">Dear ${name},</p>
        <p style="color:#374151">Your application for <strong>${grantTitle}</strong> has been received.</p>
        <div style="background:#f3f4f6;padding:16px;border-radius:4px;margin:16px 0">
          <p style="margin:0;color:#374151"><strong>Reference Number:</strong> ${refNum}</p>
          <p style="margin:4px 0 0;color:#374151"><strong>Status:</strong> Under Review</p>
        </div>
        <a href="${process.env.CLIENT_URL}/dashboard" style="display:inline-block;background:#003366;color:#fff;padding:12px 24px;text-decoration:none;border-radius:4px">Track Application</a>
      </div>
    </div>`
  }),
  statusUpdate: (name, grantTitle, status, notes) => ({
    subject: `Application Update – ${grantTitle}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#003366;padding:24px;text-align:center">
        <h1 style="color:#fff;margin:0;font-size:22px">Grants.gov</h1>
      </div>
      <div style="padding:32px;background:#fff;border:1px solid #e5e7eb">
        <h2 style="color:#003366">Application Status Update</h2>
        <p style="color:#374151">Dear ${name},</p>
        <p style="color:#374151">Your application for <strong>${grantTitle}</strong> has been updated.</p>
        <div style="background:${status==='APPROVED'?'#f0fdf4':status==='REJECTED'?'#fef2f2':'#f3f4f6'};padding:16px;border-radius:4px;border-left:4px solid ${status==='APPROVED'?'#16a34a':status==='REJECTED'?'#dc2626':'#003366'};margin:16px 0">
          <p style="margin:0;font-weight:bold;color:${status==='APPROVED'?'#15803d':status==='REJECTED'?'#dc2626':'#003366'}">Status: ${status.replace('_',' ')}</p>
          ${notes ? `<p style="margin:8px 0 0;color:#374151">${notes}</p>` : ''}
        </div>
        <a href="${process.env.CLIENT_URL}/dashboard" style="display:inline-block;background:#003366;color:#fff;padding:12px 24px;text-decoration:none;border-radius:4px">View Details</a>
      </div>
    </div>`
  })
};

const sendEmail = async (to, templateName, ...args) => {
  try {
    const template = templates[templateName](...args);
    await transporter.sendMail({
      from: `"Grants.gov" <${process.env.EMAIL_FROM}>`,
      to,
      subject: template.subject,
      html: template.html
    });
  } catch (err) {
    console.error('Email send error:', err.message);
  }
};

module.exports = { sendEmail };
