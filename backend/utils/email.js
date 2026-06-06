// ── Email is OPTIONAL — only works if SMTP credentials are set in .env ────────
const nodemailer = require('nodemailer');

const SMTP_READY = !!(
  process.env.EMAIL_HOST &&
  process.env.EMAIL_USER &&
  process.env.EMAIL_PASS &&
  process.env.EMAIL_HOST !== 'smtp.example.com'
);

let transporter = null;
if (SMTP_READY) {
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT) || 587,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
  });
  console.log('✅ Email transporter configured');
} else {
  console.log('⚠️  Email not configured — email notifications disabled');
}

const baseTemplate = (content) => `
<!DOCTYPE html><html><head><style>
body{font-family:Arial,sans-serif;background:#0f1117;color:#e2e8f0;margin:0;padding:0}
.container{max-width:600px;margin:0 auto;padding:20px}
.header{background:linear-gradient(135deg,#10b981,#059669);padding:30px;border-radius:8px 8px 0 0;text-align:center}
.header h1{color:#fff;margin:0;font-size:24px}
.body{background:#1a1d27;padding:30px;border-radius:0 0 8px 8px}
.btn{display:inline-block;background:#10b981;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;margin:16px 0}
.footer{text-align:center;color:#64748b;font-size:12px;margin-top:20px}
.badge{display:inline-block;background:#10b98130;color:#10b981;padding:4px 12px;border-radius:20px;font-size:12px}
</style></head><body><div class="container">
<div class="header"><h1>🌉 VendorBridge</h1></div>
<div class="body">${content}</div>
<div class="footer"><p>© 2024 VendorBridge ERP. All rights reserved.</p></div>
</div></body></html>`;

const sendEmail = async ({ to, subject, html }) => {
  if (!transporter) {
    console.log(`[Email skipped - no SMTP config] To: ${to} | Subject: ${subject}`);
    return;
  }
  try {
    await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, html });
  } catch (err) {
    console.log(`[Email failed] To: ${to} | Error: ${err.message}`);
    // Don't throw — email failure should never crash the API
  }
};

exports.sendRFQInvitation = async (vendorEmail, rfq) => {
  const html = baseTemplate(`
    <h2>New RFQ Invitation</h2>
    <p>You have been invited to submit a quotation for:</p>
    <h3>${rfq.title}</h3>
    <span class="badge">${rfq.category}</span>
    <p><strong>Deadline:</strong> ${new Date(rfq.deadline).toLocaleDateString()}</p>
    <p>${rfq.description}</p>
    <a href="${process.env.CLIENT_URL}/rfqs" class="btn">View RFQ &amp; Submit Quotation</a>
  `);
  await sendEmail({ to: vendorEmail, subject: `RFQ Invitation: ${rfq.title}`, html });
};

exports.sendApprovalNotification = async (email, approval, status) => {
  const html = baseTemplate(`
    <h2>Approval ${status}</h2>
    <p>Your procurement request has been <strong>${status}</strong>.</p>
    <a href="${process.env.CLIENT_URL}/approvals" class="btn">View Details</a>
  `);
  await sendEmail({ to: email, subject: `Procurement Request ${status}`, html });
};

exports.sendInvoiceEmail = async (vendorEmail, invoice) => {
  const html = baseTemplate(`
    <h2>Invoice <span class="badge">${invoice.invoiceNumber}</span></h2>
    <p>Please find your invoice details below:</p>
    <p><strong>Amount:</strong> ₹${invoice.grandTotal?.toLocaleString()}</p>
    <p><strong>Due Date:</strong> ${new Date(invoice.dueDate).toLocaleDateString()}</p>
    <a href="${process.env.CLIENT_URL}/invoices" class="btn">View Invoice</a>
  `);
  await sendEmail({ to: vendorEmail, subject: `Invoice ${invoice.invoiceNumber}`, html });
};

exports.sendPasswordReset = async (email, token) => {
  const url = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${token}`;
  const html = baseTemplate(`
    <h2>Reset Your Password</h2>
    <p>Click the button below to reset your password. This link expires in 1 hour.</p>
    <a href="${url}" class="btn">Reset Password</a>
    <p style="color:#64748b;font-size:12px;">If you didn't request this, ignore this email.</p>
  `);
  await sendEmail({ to: email, subject: 'Password Reset - VendorBridge', html });
};

exports.sendEmail = sendEmail;
