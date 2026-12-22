# Tuition Master — Full-Stack Tuition Management System
**Built by:** Dhanush Bandaru ([@dhanushbandaru944-cloud](https://github.com/dhanushbandaru944-cloud))
A full-stack web application for independent tutors and coaching centers to manage students, batches, daily attendance, monthly fees & receipts, test scores with class rankings, and study materials/notices.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS v4, Lucide Icons
- **Backend:** Node.js, Express 5, JWT Authentication (`jsonwebtoken`), `bcryptjs`
- **Database:** SQLite (using Node.js built-in `node:sqlite`, zero native compilation required)

## Project Structure

```text
tuition-master/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── db/
│       │   ├── database.js      # SQLite connection & transaction helpers
│       │   ├── schema.sql       # Relational database schema & indexes
│       │   └── seed.js          # Realistic sample seed data (batches, students, fees, tests, notices)
│       ├── middleware/
│       │   └── auth.js          # JWT Bearer authentication middleware
│       ├── routes/
│       │   ├── auth.js          # Login, current user, change password
│       │   ├── dashboard.js     # KPI cards, today's classes, low attendance, recent payments
│       │   ├── batches.js       # Batch CRUD + active student count
│       │   ├── students.js      # Student CRUD, profile history, archive/restore
│       │   ├── attendance.js    # Daily bulk attendance & monthly percentage report
│       │   ├── fees.js          # Monthly fee status, payments, auto-numbered receipts
│       │   ├── tests.js         # Tests CRUD, marks entry, auto-rank & progress analytics
│       │   └── notices.js       # Announcements, homework & study materials
│       ├── utils/helpers.js
│       └── server.js            # Express server entry point (auto-initializes & seeds DB)
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js           # Proxies /api to http://localhost:5000
│   └── src/
│       ├── components/          # Layout, Modal, ReceiptModal, PerformanceChart, etc.
│       ├── lib/api.js           # Fetch API client & formatting helpers
│       ├── pages/               # Login, Dashboard, Students & Batches, Attendance, Fees, Tests, Notices
│       ├── App.jsx
│       └── index.css            # Tailwind v4 + print stylesheet for fee receipts
└── README.md
```

## Prerequisites

- **Node.js v22.5+** (tested on Node v26) — required for built-in `node:sqlite` support.

## Quick Start (Run Locally)

### 1. Start the Backend Server

```bash
cd backend
npm install
# Optional: copy .env.example to .env (already configured for local dev)
npm run dev
```

The backend API starts at **`http://localhost:5000`**.
On first startup, it automatically creates `backend/tuition_master.db` from `src/db/schema.sql` and seeds sample data.

To reset and re-seed the database at any time:

```bash
node src/db/seed.js --reset
```

*(Note for Windows PowerShell users: if `npm` fails due to PowerShell execution policy on `npm.ps1`, use `npm.cmd` instead, e.g., `npm.cmd run dev`.)*

### 2. Start the Frontend Dev Server

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at **`http://localhost:5173`** and automatically proxies `/api/*` requests to `http://localhost:5000`.

### 3. Sign In with Demo Tutor Credentials

- **Email:** `tutor@tuitionmaster.com`
- **Password:** `admin123`

## Core Features Included

1. **Dashboard Overview:** Active students, today's scheduled classes, monthly fees collected, pending fee dues, quick action buttons (`+ Add Student`, `Mark Today's Attendance`, `Record Fee Payment`), low attendance alerts, and recent payments.
2. **Students & Batches:** Full CRUD, search & batch filters, archive/restore students, full Student Profile modal with attendance stats, fee history, and test performance chart; batch scheduling with days of the week and timings.
3. **Attendance Tracker:** One-click Present / Late / Absent marking per batch & date, "Mark All Present" helper, and monthly attendance percentage report with a customizable Low Attendance filter (`< 75%`).
4. **Fee Management & Receipts:** Monthly status tracking (`Paid`, `Partial`, `Overdue`), record payments (`Cash`, `UPI`, `Bank Transfer`), auto-numbered printable/downloadable fee receipts (`TM-YYYY-XXXX`), and one-click **Copy WhatsApp Reminder** (plus direct WhatsApp link).
5. **Test Scores & Performance:** Create tests per batch, enter student marks with live auto-calculated percentages and tie-aware class ranks, plus interactive batch/student progress charts over time.
6. **Study Materials & Notices:** Post batch-specific or all-batch announcements, homework with due dates, and resource/PDF links.
7. **Dark / Light Mode & Mobile Responsive UI:** Theme toggle persisted in `localStorage` and responsive sidebar + mobile bottom navigation.
