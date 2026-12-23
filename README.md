# GramRozgar — Agricultural Workforce Optimization Platform

**ग्रामरोजगार** | Rural India's #1 Farm Labor Marketplace  
Built for Maharashtra | Marathi · Hindi · English

---

## 🌾 What is GramRozgar?

GramRozgar connects farmers with skilled agricultural workers in real-time. Workers update their daily availability with a single tap; farmers find and book them instantly — no more wasted hours searching for labor manually.

**Key Features:**
- 🟢 **Real-time Availability System** — Workers mark themselves available/busy each day
- 🚨 **Emergency Hiring** — Post urgent jobs; all nearby workers get instant notifications
- 👥 **Team Hiring** — Hire organized labor teams for sugarcane cutting, harvesting, etc.
- 🤖 **AI Wage Engine** — Smart wage recommendations based on season, skill & local demand
- 🌐 **Trilingual** — Full Marathi, Hindi & English i18n support

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React (JSX), Vite, Tailwind CSS, Framer Motion |
| State | Zustand + localStorage persistence |
| Charts | Recharts |
| Routing | React Router v6 |
| HTTP | Axios (with auth interceptor) |
| Backend | Node.js + Express.js |
| Database | MySQL 8.x (mysql2/promise) |
| Auth | JWT + bcryptjs |
| Security | helmet, cors, express-rate-limit |

---

## 📁 Project Structure

```
gramrozgar/
├── backend/
│   ├── config/
│   │   └── db.js              # MySQL connection pool
│   ├── db/
│   │   ├── schema.sql          # All 15 MySQL tables
│   │   └── seed.sql            # 20 demo users + data
│   ├── middleware/
│   │   └── auth.js             # JWT protect + authorize
│   ├── routes/
│   │   ├── auth.js             # Login, register, profile
│   │   ├── workers.js          # Worker search, availability
│   │   ├── farmers.js          # Farmer dashboard, profile
│   │   ├── jobs.js             # Post jobs, emergency, search
│   │   ├── teams.js            # Team CRUD, member management
│   │   ├── bookings.js         # Hiring requests, status updates
│   │   ├── ratings.js          # Submit & view ratings
│   │   ├── earnings.js         # Earnings dashboard, team earnings
│   │   ├── notifications.js    # Notifications system
│   │   ├── complaints.js       # Complaints management
│   │   ├── admin.js            # Admin panel & analytics
│   │   ├── panchayat.js        # Village employment analytics
│   │   └── ai.js               # AI wage & demand predictions
│   ├── server.js               # Express app entry point
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/         # Navbar, Footer, Layout
    │   │   └── ui/             # WorkerCard, TeamCard, Spinner, AvailabilityBadge
    │   ├── i18n/               # en.js, hi.js, mr.js + index.js
    │   ├── pages/
    │   │   ├── auth/           # Login, Register
    │   │   ├── public/         # Home, About, HowItWorks, Contact, SuccessStories, Profiles
    │   │   ├── farmer/         # Dashboard, SearchWorkers, SearchTeams, PostJob, Emergency, Bookings
    │   │   ├── worker/         # Dashboard, Profile, Availability, Requests, Earnings, Ratings, History
    │   │   ├── team/           # TeamDashboard, ManageTeam, BulkRequests, TeamEarnings
    │   │   ├── panchayat/      # Village analytics dashboard
    │   │   └── admin/          # Admin panel (users, jobs, analytics)
    │   ├── store/
    │   │   ├── authStore.js    # Zustand auth (login, register, logout)
    │   │   └── languageStore.js # Language switcher
    │   └── utils/
    │       ├── api.js          # Axios instance + interceptors
    │       └── helpers.js      # Constants, formatters, color utils
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js 18+
- MySQL 8.x
- pnpm or npm

### 1. Create MySQL Database

```bash
mysql -u root -p
```

```sql
CREATE DATABASE gramrozgar CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'gramrozgar'@'localhost' IDENTIFIED BY 'yourpassword';
GRANT ALL PRIVILEGES ON gramrozgar.* TO 'gramrozgar'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 2. Run Schema + Seed

```bash
mysql -u gramrozgar -p gramrozgar < backend/src/db/schema.sql
mysql -u gramrozgar -p gramrozgar < backend/src/db/seed.sql
```

### 3. Configure Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials, JWT secret
```

**`.env` required fields:**
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=gramrozgar
DB_USER=gramrozgar
DB_PASSWORD=yourpassword
JWT_SECRET=your-very-long-secret-key-here
PORT=5000
```

### 4. Install Backend Dependencies

```bash
cd backend
npm install
npm run dev       # Development (nodemon)
# or
node server.js    # Production
```

Backend runs at: **http://localhost:5000**

### 5. Install Frontend Dependencies

```bash
cd frontend
npm install
npm run dev       # Vite dev server with API proxy
# or
npm run build && npm run preview   # Production build
```

Frontend runs at: **http://localhost:5173**  
(API calls to `/api` are proxied to `http://localhost:5000`)

---

## 🗄️ Database Schema Overview

15 tables designed for rural agricultural workforce management:

| Table | Purpose |
|-------|---------|
| `users` | Core user accounts (all roles) |
| `worker_profiles` | Worker skills, wage, availability status |
| `farmers` | Farmer farm details |
| `team_leaders` | Team leadership info |
| `teams` | Labor teams with aggregated stats |
| `team_members` | Worker-team relationships |
| `jobs` | Posted farm jobs (regular + emergency) |
| `bookings` | Hiring requests/confirmations |
| `ratings` | Worker/farmer/team reviews |
| `earnings` | Worker payment records |
| `availability_logs` | Availability change history |
| `notifications` | In-app notification system |
| `complaints` | Dispute management |
| `panchayat_analytics` | Village employment snapshots |
| `ai_predictions` | Seasonal demand forecasts |

---

## 🔌 API Endpoints Summary

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/login` | Phone + password login |
| POST | `/api/auth/register` | User registration |
| GET | `/api/auth/me` | Get current user + profile |
| GET | `/api/workers` | Search workers (filters: skill, village, availability, wage) |
| PUT | `/api/workers/availability` | Update availability status |
| GET | `/api/jobs` | Search jobs |
| POST | `/api/jobs` | Post new job (regular or emergency) |
| GET | `/api/jobs/emergency` | Get active emergency jobs |
| GET | `/api/teams` | Search teams |
| POST | `/api/teams` | Create labor team |
| POST | `/api/bookings` | Send hiring request |
| PUT | `/api/bookings/:id/status` | Accept/reject/complete booking |
| POST | `/api/ratings` | Submit rating |
| GET | `/api/earnings/my` | Worker earnings dashboard |
| GET | `/api/earnings/team/:id` | Team earnings |
| GET | `/api/notifications/my` | Get user notifications |
| GET | `/api/panchayat/dashboard` | Village analytics |
| GET | `/api/admin/dashboard` | Admin stats |
| GET | `/api/ai/wage-recommendation` | AI wage suggestions |
| GET | `/api/ai/seasonal-demand` | Seasonal labor demand |

---

## 🎨 UI Design System

- **Primary Color**: Green (`#16a34a`) — agricultural & growth
- **Earth Color**: Brown (`#92400e`) — soil & traditional
- **Harvest Color**: Amber (`#d97706`) — crops & harvest season
- **Font**: Inter (English) + Noto Sans Devanagari (Marathi/Hindi)
- **Animations**: Framer Motion — subtle, fast, mobile-first
- **Components**: Custom card, badge, btn-primary, btn-secondary, input, label classes via Tailwind

---

## 🚀 Production Deployment Notes

1. Set `NODE_ENV=production` in backend `.env`
2. Set strong `JWT_SECRET` (min 32 chars)
3. Configure MySQL with production credentials
4. Run `npm run build` in frontend, serve `dist/` folder via Nginx
5. Backend behind reverse proxy (Nginx/Caddy) with SSL
6. Enable PM2 for backend process management

---

## 📞 Support

Built for rural Maharashtra agricultural labor market.  
**Languages**: मराठी • हिंदी • English  
**Target Districts**: Solapur, Sangli, Satara, Kolhapur, Osmanabad, Latur
