# 🏋️ GENZ FITNESS – Website + Backend

Official website for **GENZ FITNESS**, Sivakasi's premier gym and recreation club.

---

## 📁 File Structure

```
genz-fitness/
├── index.html          ← Full website (frontend)
├── server.js           ← Node.js + Express backend
├── package.json        ← Dependencies
├── .env.example        ← Environment variables template
├── analytics.json      ← Auto-created: click tracking data
└── enquiries.json      ← Auto-created: contact form submissions
```

---

## 🚀 Setup & Run (Local)

### Step 1 – Install Node.js
Download from https://nodejs.org (v16+)

### Step 2 – Install Dependencies
```bash
cd genz-fitness
npm install
```

### Step 3 – Configure Environment
```bash
cp .env.example .env
# Open .env and fill in your WhatsApp number, email, etc.
```

### Step 4 – Run the Server
```bash
npm start
# Website opens at http://localhost:3000
```

---

## ⚙️ What the Backend Does

| Route | Method | Description |
|---|---|---|
| `/` | GET | Serves the website |
| `/api/contact` | POST | Saves enquiry + sends email alert |
| `/social/instagram` | GET | Tracked redirect to Instagram |
| `/social/facebook` | GET | Tracked redirect to Facebook |
| `/social/whatsapp` | GET | Redirect to WhatsApp chat |
| `/api/analytics` | GET | View click analytics (admin) |
| `/api/enquiries` | GET | View all enquiries (admin) |

### Admin API Usage
Add header `x-admin-token: genz_admin_2025` (change in .env)

```bash
# View analytics
curl -H "x-admin-token: genz_admin_2025" http://localhost:3000/api/analytics

# View enquiries
curl -H "x-admin-token: genz_admin_2025" http://localhost:3000/api/enquiries
```

---

## 📱 WhatsApp Setup
1. Open `.env`
2. Set `WHATSAPP_NUMBER=91XXXXXXXXXX` (your real number)
3. In `index.html`, find all `wa.me/919999XXXXXX` and replace with your number

## 📧 Email Notifications Setup
1. Go to your Gmail → Security → App Passwords
2. Generate an App Password
3. Put it in `.env` as `SMTP_PASS`

---

## 🌐 Deploy to Production

### Option A: Railway.app (Free)
```bash
npm install -g railway
railway login
railway init
railway up
```

### Option B: Render.com (Free)
- Push to GitHub
- Connect repo at render.com
- Set Build Command: `npm install`
- Set Start Command: `npm start`
- Add environment variables in dashboard

### Option C: VPS (DigitalOcean / Hostinger)
```bash
# Install PM2 for production
npm install -g pm2
pm2 start server.js --name genz-fitness
pm2 startup
pm2 save
```

---

## 🔧 Customization

| What | Where |
|---|---|
| WhatsApp number | `.env` + search `wa.me/` in `index.html` |
| Gym phone number | `#contact` section in `index.html` |
| Membership prices | `#membership` section in `index.html` |
| Gallery images | Replace Unsplash URLs with your own |
| Admin token | `ADMIN_TOKEN` in `.env` |

---

Built with ❤️ for GENZ FITNESS, Sivakasi 🏋️
