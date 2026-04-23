/**
 * GENZ FITNESS – Backend Server (Node.js + Express)
 * ===================================================
 * Handles: Contact form, Social media redirects,
 * WhatsApp routing, Analytics tracking, Static files
 *
 * Usage:
 *   npm install
 *   node server.js
 *
 * Set environment variables in .env before running.
 */

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');
const nodemailer = require('nodemailer');
const rateLimit  = require('express-rate-limit');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─────────────────────────────────────────
// CONFIG  (edit these or use .env)
// ─────────────────────────────────────────
const CONFIG = {
  gymName     : 'GENZ FITNESS',
  whatsappNum : process.env.WHATSAPP_NUMBER || '919999XXXXXX', // replace with real number
  instagramURL: 'https://share.google/E6brw45lUHEnXM1V8',
  facebookURL : 'https://share.google/QxzTiIGDrClZSEADL',
  justdialURL : 'https://www.justdial.com/Sivakasi/Gen-z-fitness-and-recreation-adult-club/9999P4562-4562-250114130725-M1V2_BZDET',
  adminEmail  : process.env.ADMIN_EMAIL  || 'genzfitness@youremail.com',
  smtpHost    : process.env.SMTP_HOST    || 'smtp.gmail.com',
  smtpPort    : process.env.SMTP_PORT    || 587,
  smtpUser    : process.env.SMTP_USER    || 'your_gmail@gmail.com',
  smtpPass    : process.env.SMTP_PASS    || 'your_app_password',
};

// ─────────────────────────────────────────
// MIDDLEWARE
// ─────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));   // serve index.html + assets

// Rate limiter for APIs
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 50,
  message: { error: 'Too many requests. Please try again later.' }
});
app.use('/api/', apiLimiter);

// ─────────────────────────────────────────
// ANALYTICS FILE  (simple JSON store)
// ─────────────────────────────────────────
const ANALYTICS_FILE = path.join(__dirname, 'analytics.json');
const ENQUIRIES_FILE = path.join(__dirname, 'enquiries.json');

function readJSON(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch { return fallback; }
}
function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// ─────────────────────────────────────────
// EMAIL TRANSPORTER
// ─────────────────────────────────────────
const transporter = nodemailer.createTransport({
  host : CONFIG.smtpHost,
  port : CONFIG.smtpPort,
  secure: false,
  auth : { user: CONFIG.smtpUser, pass: CONFIG.smtpPass },
});

// ─────────────────────────────────────────
// ROUTES
// ─────────────────────────────────────────

/** GET / — serve the website */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// ─── Contact Form ─────────────────────────
/**
 * POST /api/contact
 * Body: { name, phone, email, plan, message }
 * Saves enquiry to JSON + sends email alert
 */
app.post('/api/contact', async (req, res) => {
  const { name, phone, email, plan, message } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ success: false, error: 'Name and phone are required.' });
  }

  const enquiry = {
    id       : Date.now(),
    name, phone, email: email || '—',
    plan     : plan || '—',
    message  : message || '—',
    timestamp: new Date().toISOString(),
    ip       : req.ip,
  };

  // Save to enquiries.json
  const enquiries = readJSON(ENQUIRIES_FILE, []);
  enquiries.push(enquiry);
  writeJSON(ENQUIRIES_FILE, enquiries);
  console.log(`📩 New enquiry from ${name} (${phone})`);

  // Send email notification (non-blocking)
  try {
    await transporter.sendMail({
      from   : `"${CONFIG.gymName} Website" <${CONFIG.smtpUser}>`,
      to     : CONFIG.adminEmail,
      subject: `🏋️ New Enquiry – ${name} | ${CONFIG.gymName}`,
      html   : `
        <div style="font-family:sans-serif;max-width:560px;margin:auto">
          <h2 style="color:#b8ff00;background:#080808;padding:20px;margin:0">
            💪 New Enquiry – ${CONFIG.gymName}
          </h2>
          <table style="width:100%;border-collapse:collapse">
            <tr><td style="padding:12px;border:1px solid #eee;font-weight:bold">Name</td><td style="padding:12px;border:1px solid #eee">${name}</td></tr>
            <tr><td style="padding:12px;border:1px solid #eee;font-weight:bold">Phone</td><td style="padding:12px;border:1px solid #eee">${phone}</td></tr>
            <tr><td style="padding:12px;border:1px solid #eee;font-weight:bold">Email</td><td style="padding:12px;border:1px solid #eee">${email || '—'}</td></tr>
            <tr><td style="padding:12px;border:1px solid #eee;font-weight:bold">Plan Interest</td><td style="padding:12px;border:1px solid #eee">${plan || '—'}</td></tr>
            <tr><td style="padding:12px;border:1px solid #eee;font-weight:bold">Message</td><td style="padding:12px;border:1px solid #eee">${message || '—'}</td></tr>
            <tr><td style="padding:12px;border:1px solid #eee;font-weight:bold">Time</td><td style="padding:12px;border:1px solid #eee">${new Date().toLocaleString('en-IN')}</td></tr>
          </table>
          <div style="padding:16px;background:#f9f9f9;margin-top:16px">
            <a href="https://wa.me/${CONFIG.whatsappNum}?text=Hi+${encodeURIComponent(name)}+I+saw+your+enquiry+on+GENZ+FITNESS+website!"
               style="background:#25D366;color:#fff;padding:12px 24px;text-decoration:none;border-radius:4px;font-weight:bold">
              Reply on WhatsApp
            </a>
          </div>
        </div>`
    });
  } catch (err) {
    console.warn('Email send failed (configure SMTP in .env):', err.message);
  }

  res.json({ success: true, message: 'Enquiry received! We will contact you soon.' });
});

// ─── Social Redirect Routes ───────────────

/**
 * GET /social/instagram
 * Backend redirect with click tracking
 */
app.get('/social/instagram', (req, res) => {
  trackClick('instagram');
  res.redirect(302, CONFIG.instagramURL);
});

/**
 * GET /social/facebook
 */
app.get('/social/facebook', (req, res) => {
  trackClick('facebook');
  res.redirect(302, CONFIG.facebookURL);
});

/**
 * GET /social/justdial
 */
app.get('/social/justdial', (req, res) => {
  trackClick('justdial');
  res.redirect(302, CONFIG.justdialURL);
});

/**
 * GET /social/whatsapp
 * Redirects to WhatsApp with pre-filled message
 */
app.get('/social/whatsapp', (req, res) => {
  const msg = req.query.msg || 'Hi! I want to know more about GENZ FITNESS membership plans!';
  trackClick('whatsapp');
  res.redirect(302, `https://wa.me/${CONFIG.whatsappNum}?text=${encodeURIComponent(msg)}`);
});

// ─── Analytics Tracking API ───────────────

/** POST /api/social/track */
app.post('/api/social/track', (req, res) => {
  const { platform } = req.body;
  if (platform) trackClick(platform);
  res.json({ success: true });
});

/** POST /api/whatsapp/track */
app.post('/api/whatsapp/track', (req, res) => {
  trackClick('whatsapp');
  res.json({ success: true });
});

/** GET /api/analytics  (admin endpoint) */
app.get('/api/analytics', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (token !== (process.env.ADMIN_TOKEN || 'genz_admin_2025')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const analytics = readJSON(ANALYTICS_FILE, { clicks: {} });
  const enquiries = readJSON(ENQUIRIES_FILE, []);
  res.json({ analytics, totalEnquiries: enquiries.length, enquiries });
});

/** GET /api/enquiries (admin) */
app.get('/api/enquiries', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (token !== (process.env.ADMIN_TOKEN || 'genz_admin_2025')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  res.json(readJSON(ENQUIRIES_FILE, []));
});

// ─── Helper ───────────────────────────────
function trackClick(platform) {
  const data = readJSON(ANALYTICS_FILE, { clicks: {}, lastUpdated: '' });
  data.clicks[platform] = (data.clicks[platform] || 0) + 1;
  data.lastUpdated = new Date().toISOString();
  writeJSON(ANALYTICS_FILE, data);
  console.log(`📊 Click tracked: ${platform}`);
}

// ─── 404 Handler ──────────────────────────
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

// ─── Start Server ─────────────────────────
app.listen(PORT, () => {
  console.log(`\n🏋️  GENZ FITNESS Backend running on http://localhost:${PORT}`);
  console.log(`📊  Analytics : GET /api/analytics  (header: x-admin-token)`);
  console.log(`📩  Enquiries : GET /api/enquiries   (header: x-admin-token)`);
  console.log(`🔗  Redirects : /social/instagram | /social/facebook | /social/whatsapp\n`);
});
