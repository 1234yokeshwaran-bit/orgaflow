# ⚡ OrgaFlow — Multi-Tenant Task Management Platform

A production-grade, full-stack SaaS application for managing tasks, teams, and workflows across organizations.

## 🚀 Quick Start

### 1. Backend
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev
```
Backend runs on **http://localhost:5000**

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on **http://localhost:5173**

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Chart.js, React Router |
| Backend | Node.js, Express.js |
| Database | PostgreSQL (Supabase) |
| ORM | Prisma |
| Auth | JWT + bcrypt + Google OAuth |
| Validation | Zod |
| Logging | Winston |

## ✨ Features

- JWT Authentication (login/signup with password hashing)
- Google OAuth integration
- Role-Based Access Control (Admin, Manager, Member)
- Multi-Tenant system with data isolation
- Task CRUD with assignment, priority, status
- Audit logging for all actions
- API rate limiting
- Premium dark theme UI
- Responsive design

## 🚀 Deployment

### Frontend → Vercel
```bash
cd frontend
npx vercel
```

### Backend → Render / Railway
Set environment variables and deploy `backend/` directory.
