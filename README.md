# FitForge

**Build Consistency. Track Progress. Stay Strong.**

A full-stack fitness & wellness web application built with React, Vite, Tailwind CSS, Node.js, Express, Prisma ORM, and PostgreSQL.

## Prerequisites
- Node.js 18+ (tested with Node 24)
- PostgreSQL 14+ (local or hosted)

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your DATABASE_URL and a strong JWT_SECRET
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```
API runs at `http://localhost:5000`. Health check: `GET /api/health`.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
App runs at `http://localhost:5173` (proxies `/api` to `http://localhost:5000`).

## Main Pages
- `/` — Landing page
- `/login` & `/register` — Authentication (JWT + bcrypt)
- `/onboarding` — Initial fitness preferences & auto-plan generation
- `/dashboard` — Personalized stats, today’s workout, weekly chart, rest timer, recent activity
- `/plan` — Weekly workout calendar, exercise search, instructions, rest timer, completion tracking, regenerate plan
- `/progress` — Workout history, date filter, Recharts activity chart, exercise completion log, activity notes
- `/profile` — Account details, workout preferences update, regenerate plan
