# Club Connect
**A Skill-Based Club Recommendation and Opportunity Platform for College Students**

Club Connect is a full-stack web application built with **React + TypeScript + Vite + Tailwind CSS + GSAP + Framer Motion** on the frontend and **Python + Flask + SQLAlchemy + Flask-Migrate + JWT + MySQL** on the backend.

---

## Key Features

- **Soda-Inspired Landing Experience**: Dark radial gradient theme transitions, glassmorphism navigation, cursor-responsive 3D student showcase card, parallax & pointer-repulsion floating badges, translucent bubbles, and a 4-theme category switcher (`Coding and Technology`, `AI and Robotics`, `Arts and Culture`, `Sports and Fitness`) respecting `prefers-reduced-motion`.
- **Role-Based Authentication & Security**: JWT authentication, password hashing (`Werkzeug`), token revocation on logout, rate limiting on auth endpoints, and strict role separation (`student`, `club_head`, `admin`). Admin accounts cannot be self-registered and are provisioned securely via CLI.
- **Rule-Based Recommendation Engine**: Evaluates Skills (40%), Interests (25%), Experience (15%), Prior Participation (10%), and Availability (10%) with strict department/year eligibility checks, transparent breakdowns, zero points for unknown skills, and student feedback ratings.
- **Skill Gap Analysis**: Compares student proficiencies against club and position requirements, surfacing missing skills, learning resources, and relevant campus workshops/competitions.
- **Certificate Upload & Human Verification**: Validated PDF/JPG/JPEG/PNG uploads (extension + magic-byte signature + 5MB limit) stored safely outside webroot and verified manually by Admins.
- **Club Head & Admin Workspaces**: Position management, side-by-side applicant comparison, shortlisting/selection with atomic slot tracking, opportunity curation, report resolution, analytics, and audit logs.

---

## Project Structure

```text
club-connect/
├── frontend/                  # React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/        # Navbar, DashboardLayout, CertificateViewerModal, etc.
│   │   ├── context/           # AuthContext
│   │   ├── hooks/             # useReducedMotion
│   │   ├── pages/             # Public, Student, Club Head, Admin pages
│   │   ├── services/          # Centralized Axios client (VITE_API_URL)
│   │   └── types/             # TypeScript domain interfaces
│   ├── vercel.json            # SPA routing fallback for Vercel
│   └── .env.example
├── backend/                   # Flask REST API + MySQL Models + Migrations
│   ├── app/
│   │   ├── middleware/        # JWT role guards & rate limiter
│   │   ├── models/            # 19 MySQL tables + token revocation table
│   │   ├── routes/            # Modular REST blueprints
│   │   ├── services/          # Recommendation engine, skill gap, notifications, audit
│   │   └── utils/             # Validators & secure file upload helpers
│   ├── migrations/            # Alembic / Flask-Migrate directory
│   ├── tests/                 # Automated pytest suite
│   ├── app.py
│   ├── config.py
│   ├── render.yaml
│   └── .env.example
└── README.md
```

---

## Local Setup (MySQL + Flask + React)

### 1. Create the MySQL Database
Ensure MySQL 8.0 is running on `127.0.0.1:3306` and create the schema:
```sql
CREATE DATABASE IF NOT EXISTS club_connect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Configure & Run the Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
```
Edit `backend/.env` and set your MySQL connection string and secrets:
```env
FLASK_APP=app.py
FLASK_ENV=development
SECRET_KEY=<your-random-secret>
JWT_SECRET_KEY=<your-random-jwt-secret>
DATABASE_URL=mysql+pymysql://root:<your-mysql-password>@127.0.0.1:3306/club_connect
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Initialize tables/migrations, seed initial campus clubs & skills, and provision an Admin account:
```bash
python -m flask --app app.py db migrate -m "Initial MySQL schema"
python -m flask --app app.py db upgrade
python -m flask --app app.py seed-catalog
python -m flask --app app.py provision-admin --email admin@college.edu --name "Platform Admin"
```
Start the Flask server:
```bash
python app.py
```
Verify health check: `GET http://localhost:5000/api/health`

### 3. Configure & Run the Frontend
```bash
cd frontend
npm install
cp .env.example .env
```
Ensure `frontend/.env` points to your backend API:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the Vite development server:
```bash
npm run dev
```
Open `http://localhost:5173`.

---

## Automated Tests

Run the backend workflow suite (uses isolated in-memory SQLite for unit/integration isolation):
```bash
python -m pytest backend/tests -v
```

---

## Deployment Guide

You can deploy **both Frontend & Backend together in one Vercel project using Vercel Services** (one repository, one deployment, one public domain), or optionally host the backend on Render. Both options require a cloud **Managed MySQL** database (e.g., Aiven, Railway, TiDB Cloud, or AWS RDS).

### Option A: Single Vercel Project via Vercel Services (Recommended)
Root `vercel.json` defines two Vercel Services (`frontend` from `frontend/` using Vite, and `backend` from `backend/` using Flask with `wsgi:app` entrypoint) and routes `/api/*` to Flask and `/*` to the React SPA:
- **Root Directory**: leave blank (`.`)
- **Framework Preset**: **`Services`** (under Vercel **Settings → Build and Deployment**)
- **Environment Variables** in Vercel Project Settings:
  - `DATABASE_URL` = your cloud MySQL URL (`mysql+pymysql://user:pass@host:port/dbname` or `mysql://...`)
  - `MYSQL_SSL=true` (if your cloud MySQL requires SSL; optionally `MYSQL_SSL_CA` with a file path or PEM certificate)
  - `SECRET_KEY` & `JWT_SECRET_KEY` = strong random secrets
  - `AUTO_INIT_DB=true` (creates missing tables and seeds clubs/opportunities automatically on first request without dropping existing data)
  - `MAIL_SERVER=smtp.gmail.com`, `MAIL_PORT=587`, `MAIL_USE_TLS=true`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_DEFAULT_SENDER`
- Do **not** set `VITE_API_URL` (the frontend automatically uses `/api` on the same Vercel domain).

### Option B: Separate Backend (Render) + Frontend (Vercel)
#### 1. Backend Deployment (Render)
- **Root Directory**: `backend`
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `gunicorn wsgi:app --bind 0.0.0.0:$PORT --workers 2`
- **Environment Variables**:
  - `FLASK_ENV=production`
  - `SECRET_KEY` (strong random secret)
  - `JWT_SECRET_KEY` (strong random secret)
  - `DATABASE_URL` (managed MySQL connection string)
  - `MYSQL_SSL=true` (or `MYSQL_SSL_CA`)
  - `AUTO_INIT_DB=true`
  - `CORS_ORIGINS` (your Vercel frontend URL, e.g. `https://your-site.vercel.app`)

#### 2. Frontend Deployment (Vercel)
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variable**:
  - `VITE_API_URL=https://your-backend-domain.onrender.com/api`
- `frontend/vercel.json` is already included for SPA client-side routing fallback.
