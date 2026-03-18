# Grants.gov – Federal Grant Management Portal

> "Find and apply for federal grants." — U.S. Department of Health & Human Services

## Project Structure

```
grants-gov/
├── client/          # React frontend → deploy to Netlify
└── server/          # Node.js + Express API → deploy to Railway
```

---

## 🚀 Deployment Guide

### Step 1 — Deploy the Backend to Railway

1. Go to [railway.app](https://railway.app) and sign up/log in
2. Click **New Project → Deploy from GitHub repo**
3. Connect your GitHub and push this repo
4. Select the `/server` folder as the root directory
5. Railway will auto-detect Node.js

**Add these environment variables in Railway dashboard:**

| Variable | Value |
|---|---|
| `DATABASE_URL` | Auto-filled when you add a Postgres plugin |
| `JWT_SECRET` | Any long random string (e.g. 64 random chars) |
| `JWT_EXPIRES_IN` | `7d` |
| `CLIENT_URL` | Your Netlify URL (add after Step 2) |
| `SMTP_HOST` | `smtp.sendgrid.net` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | `apikey` |
| `SMTP_PASS` | Your SendGrid API key |
| `EMAIL_FROM` | `noreply@yourdomain.com` |

6. In Railway, click **+ New → Database → PostgreSQL** to add a database
7. The `DATABASE_URL` will be automatically injected
8. Railway runs `npm run migrate && npm start` automatically

**Your API URL will be:** `https://your-app.up.railway.app`

---

### Step 2 — Deploy the Frontend to Netlify

1. Go to [netlify.com](https://netlify.com) and sign up/log in
2. Click **Add new site → Import an existing project**
3. Connect GitHub and select this repo
4. Set **Base directory** to `client`
5. Build command: `npm run build`
6. Publish directory: `dist`

**Add this environment variable in Netlify → Site settings → Environment variables:**

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://your-railway-app.up.railway.app/api` |

7. Click **Deploy site**

**Go back to Railway** and update `CLIENT_URL` with your Netlify URL.

---

### Step 3 — Create Your First Admin User

After deploy, register normally at `/register`, then run this in Railway's shell:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your@email.com';
```

Access the Railway shell via: Railway dashboard → your service → **Shell** tab

---

### Step 4 — Add Sample Grants (Optional)

In the Railway shell:
```bash
node -e "
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.grant.create({ data: {
  title: 'Community Health Initiative Grant',
  description: 'Supporting local health programs that serve underrepresented communities.',
  amount: 250000,
  deadline: new Date('2026-12-31'),
  category: 'Health',
  eligibility: 'Non-profit organizations with 501(c)(3) status operating for at least 2 years.'
}}).then(g => { console.log('Created:', g.id); p.\$disconnect(); });
"
```

---

## Local Development

```bash
# Install all dependencies
cd client && npm install
cd ../server && npm install

# Set up server env
cd server && cp .env.example .env
# Edit .env with your local DATABASE_URL

# Run migrations
cd server && npx prisma migrate dev

# Start both servers (two terminals)
cd client && npm run dev      # http://localhost:5173
cd server && npm run dev      # http://localhost:5000
```

---

## User Roles

| Role | Access |
|---|---|
| `APPLICANT` | Browse grants, submit applications, view own dashboard |
| `REVIEWER` | Everything above + view all applications, submit reviews |
| `ADMIN` | Everything above + manage grants, change user roles |

## Tech Stack

- **Frontend:** React 18, Vite, React Router v6, Axios
- **Backend:** Node.js, Express, Prisma ORM, JWT auth, bcrypt
- **Database:** PostgreSQL
- **Email:** Nodemailer (SendGrid SMTP)
- **Hosting:** Netlify (frontend) + Railway (backend + DB)
