<div align="center">
  <img src="client/public/favicon.svg" width="60" alt="HireFlow logo" />

  # HireFlow

  **AI-Powered Recruitment Platform**

  [![CI](https://github.com/your-username/hireflow/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/hireflow/actions/workflows/ci.yml)
  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
  [![Node](https://img.shields.io/badge/Node-22-green.svg)](https://nodejs.org)
  [![React](https://img.shields.io/badge/React-19-61DAFB.svg)](https://react.dev)

  [Live Demo](https://hireflow.vercel.app) · [API Docs](https://hireflow-api.onrender.com/api/v1/health) · [Report a Bug](https://github.com/your-username/hireflow/issues)
</div>

---

## What is HireFlow?

HireFlow is a **multi-tenant SaaS recruitment platform** that uses Google Gemini AI to automate resume screening, giving every applicant a fit score and skills-gap analysis the moment they apply. Recruiters drag candidates through a Kanban pipeline, chat with an AI assistant about any applicant, and track hiring performance through a real-time analytics dashboard.

Built as a production-grade portfolio project demonstrating the full MERN stack — auth patterns, caching, AI integration, RBAC, Docker, CI/CD, and responsive UI — all in one cohesive product.

---

## Feature Highlights

| Area | What's built |
|------|-------------|
| 🤖 **Gemini AI** | Resume screening on every application (0–100 fit score + skills gap) |
| 📋 **Kanban Pipeline** | Drag-and-drop candidate board with custom stages per company |
| 🔐 **Auth** | JWT with refresh-token rotation, httpOnly cookies, bcrypt |
| 🛡️ **RBAC** | 5 roles: super\_admin → company\_admin → recruiter → interviewer → applicant |
| ⚡ **Redis Cache** | API response caching (5–15 min TTL), rate limiting, refresh-token store |
| 📊 **Analytics** | Funnel chart, time-to-hire trend, KPI cards — all via MongoDB aggregation |
| ☁️ **Cloudinary** | Resume PDF upload, avatar + logo images with auto-transform |
| 🐳 **Docker** | Full local dev stack in one `docker compose up` |
| ✅ **Tests** | Vitest unit tests (services) + Supertest integration tests (API routes) |
| 🚀 **CI/CD** | GitHub Actions: lint → test → build on PR; deploy on merge to `main` |

---

## Tech Stack

```
┌─────────────────────────────────────────────────────────┐
│  Client (Vercel)                                        │
│  React 19 · Vite · TanStack Query · Zustand            │
│  Tailwind CSS · Recharts · React Router v7              │
└───────────────────────┬─────────────────────────────────┘
                        │ REST / HTTPS
┌───────────────────────▼─────────────────────────────────┐
│  API Server (Render)                                    │
│  Node.js 22 · Express 5 · Mongoose 8                   │
│  JWT · Zod validation · Multer uploads                 │
└──────┬────────────────┬──────────────┬──────────────────┘
       │                │              │
┌──────▼──────┐  ┌──────▼──────┐  ┌───▼─────────────┐
│  MongoDB    │  │  Redis      │  │  Gemini 1.5 Pro │
│  Atlas      │  │  Cache +    │  │  AI Screening   │
│  5 models   │  │  Rate limit │  │  JD Generator   │
└─────────────┘  └─────────────┘  └─────────────────┘
                        │
                 ┌──────▼──────┐
                 │  Cloudinary │
                 │  PDFs +     │
                 │  Images     │
                 └─────────────┘
```

---

## Getting Started

### Prerequisites

- Node.js 22+
- Docker Desktop (for the recommended path)
- Accounts: [MongoDB Atlas](https://cloud.mongodb.com) · [Cloudinary](https://cloudinary.com) · [Google AI Studio](https://aistudio.google.com)

### 1 — Clone

```bash
git clone https://github.com/your-username/hireflow.git
cd hireflow
```

### 2 — Environment variables

```bash
cp server/.env.example server/.env
cp client/.env.local.example client/.env.local
```

Edit `server/.env` with your real keys:

```env
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/hireflow
JWT_ACCESS_SECRET=change_me_32_chars_minimum_random
JWT_REFRESH_SECRET=change_me_32_chars_minimum_random
REDIS_URL=redis://localhost:6379
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GEMINI_API_KEY=your_gemini_key
CLIENT_URL=http://localhost:5173
```

### 3 — Run with Docker (recommended)

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend (React) | http://localhost:5173 |
| API (Express) | http://localhost:5000/api/v1 |
| MongoDB | localhost:27017 |
| Redis | localhost:6379 |

### 4 — Run without Docker

```bash
# Terminal 1 — API
cd server && npm install && npm run dev

# Terminal 2 — Client
cd client && npm install && npm run dev
```

### 5 — Seed demo data

```bash
cd server && npm run seed
```

This inserts 2 companies, 5 jobs, 6 applicants with AI scores, and 4 staff accounts.

---

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Company Admin | admin@demo.com | Demo@1234 |
| Recruiter | recruiter@demo.com | Demo@1234 |
| Interviewer | interviewer@demo.com | Demo@1234 |
| Applicant | applicant@demo.com | Demo@1234 |

---

## Project Structure

```
hireflow/
├── client/                    # React 19 + Vite SPA
│   ├── src/
│   │   ├── components/        # ui/ layout/ auth/ jobs/ pipeline/ ai/ analytics/ shared/
│   │   ├── hooks/             # useAuth useJobs useApplications useAnalytics useCompany useUsers
│   │   ├── pages/             # auth/ dashboard/ jobs/ pipeline/ analytics/ settings/ candidates/
│   │   ├── services/          # Axios service modules per API domain
│   │   ├── store/             # Zustand: authStore uiStore
│   │   └── utils/             # constants formatters validators
│   └── __tests__/             # Vitest + React Testing Library
│
├── server/                    # Node.js 22 + Express 5 API
│   ├── src/
│   │   ├── config/            # db redis cloudinary gemini
│   │   ├── controllers/       # auth users jobs applications ai analytics companies upload
│   │   ├── middleware/        # authenticate authorize validate cache rateLimiter upload error
│   │   ├── models/            # User Company Job Application AuditLog
│   │   ├── routes/            # index + per-domain route files
│   │   ├── services/          # ai token email analytics
│   │   └── utils/             # ApiError ApiResponse asyncHandler logger seedData
│   └── __tests__/             # unit/ integration/ (Vitest + Supertest + mongodb-memory-server)
│
├── docker/                    # client.Dockerfile  server.Dockerfile
├── docker-compose.yml         # Full local dev stack
├── docker-compose.prod.yml    # Self-hosted production
└── .github/workflows/         # ci.yml  deploy.yml
```

---

## API Reference

Base URL: `https://hireflow-api.onrender.com/api/v1`

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | Public | Create account |
| POST | `/auth/login` | Public | Login → token pair |
| POST | `/auth/refresh` | Cookie | Rotate access token |
| POST | `/auth/logout` | Bearer | Revoke refresh token |
| GET  | `/auth/me` | Bearer | Own user object |
| POST | `/auth/forgot-password` | Public | Send reset email |
| POST | `/auth/reset-password` | Public | Confirm new password |

### Jobs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET  | `/jobs` | Public | Paginated job listing |
| GET  | `/jobs/:id` | Public | Job detail |
| POST | `/jobs` | Recruiter+ | Create job |
| PUT  | `/jobs/:id` | Recruiter+ | Update job |
| PATCH | `/jobs/:id/status` | Recruiter+ | Toggle status |
| DELETE | `/jobs/:id` | Admin | Delete job |
| GET  | `/jobs/mine` | Recruiter+ | Company's own jobs |

### Applications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/applications` | Applicant | Submit application |
| GET  | `/applications/my` | Applicant | Own applications |
| GET  | `/applications/job/:jobId` | Recruiter+ | All for a job |
| GET  | `/applications/:id` | Auth | Single application |
| PATCH | `/applications/:id/stage` | Recruiter+ | Move pipeline stage |
| POST | `/applications/:id/notes` | Recruiter+ | Add internal note |
| POST | `/applications/:id/schedule` | Recruiter+ | Schedule interview |

### AI
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/ai/screen/:applicationId` | Recruiter+ | Trigger AI screening |
| POST | `/ai/chat` | Recruiter+ | Chat about candidate |
| POST | `/ai/generate-jd` | Recruiter+ | AI job description |
| GET  | `/ai/skills-gap/:applicationId` | Recruiter+ | Skills gap analysis |

### Analytics
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/analytics/overview` | Admin/Recruiter | KPI metrics |
| GET | `/analytics/funnel` | Admin/Recruiter | Stage funnel |
| GET | `/analytics/time-to-hire` | Admin/Recruiter | Hire time trend |

---

## Running Tests

```bash
# Server — unit + integration
cd server && npm test

# Client — component + page tests
cd client && npm test

# Watch mode (either)
npm run test:watch
```

---

## Deployment

### Vercel (Frontend)

1. Import the repo on [vercel.com](https://vercel.com)
2. Set **Root Directory** → `client`
3. Add env var: `VITE_API_URL=https://your-api.onrender.com/api/v1`
4. Deploy — Vercel auto-detects Vite

### Render (Backend)

1. New **Web Service** → connect your repo
2. **Root Directory** → `server`
3. **Build command** → `npm install`
4. **Start command** → `node server.js`
5. Add all env vars from `server/.env.example`
6. Add a **Redis** instance on Render, copy URL to `REDIS_URL`

### GitHub Secrets required for CI/CD

| Secret | Where to get it |
|--------|----------------|
| `VERCEL_TOKEN` | vercel.com → Settings → Tokens |
| `RENDER_DEPLOY_HOOK_URL` | Render → Service → Settings → Deploy Hook |

---

## RBAC — Role Permissions

| Permission | super\_admin | company\_admin | recruiter | interviewer | applicant |
|-----------|:-----------:|:--------------:|:---------:|:-----------:|:---------:|
| Create jobs | ✅ | ✅ | ✅ | — | — |
| View all applications | ✅ | ✅ | ✅ | ✅ | — |
| Move pipeline stages | ✅ | ✅ | ✅ | — | — |
| Add interview notes | ✅ | ✅ | ✅ | ✅ | — |
| View analytics | ✅ | ✅ | ✅ | — | — |
| Company settings | ✅ | ✅ | — | — | — |
| Invite team members | ✅ | ✅ | — | — | — |
| Apply to jobs | — | — | — | — | ✅ |
| View own applications | — | — | — | — | ✅ |

---

## Redis Caching Strategy

| Cache key pattern | TTL | Invalidated on |
|-------------------|-----|----------------|
| `cache:/api/v1/jobs*` | 5 min | Job create / update / delete |
| `cache:/api/v1/analytics/overview*` | 15 min | Any application event |
| `cache:/api/v1/analytics/funnel*` | 15 min | Stage move |
| `rate:login:{ip}` | 1 hour | — (sliding window) |
| `rate:ai:{userId}` | 1 hour | — (max 20 AI calls/hr) |
| `session:refresh:{userId}` | 7 days | Logout / token rotation |

---

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit with conventional commits: `git commit -m "feat: add email notifications"`
4. Push and open a PR against `develop`
5. CI must pass before merge

---

## License

MIT © 2026 HireFlow. See [LICENSE](LICENSE) for details.

---

<div align="center">
  Built with ☕ and too many late nights. Star the repo if it helped you!
</div>
