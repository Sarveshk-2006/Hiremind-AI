# HireMind AI — AI-Powered Recruitment & ATS

> **PS-2: AI-Powered Recruitment & Applicant Tracking System (ATS)**

HireMind AI transforms traditional recruitment with intelligent candidate matching, explainable AI scoring, and an interactive AI hiring workflow.

---

## 🏗️ System Architecture

HireMind AI uses a decoupled, modern architecture:

```text
HireMind AI Architecture
├── Next.js App Router Frontend (/)         -> Port 3000
└── Express + TypeScript Backend (/server) -> Port 5000
    └── MongoDB + Mongoose Database        -> Port 27017
```

### 1. Frontend (`/`)
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + `next-themes` (Dark/Light mode support)
- **API Integration**: Centralized API abstraction in `lib/api-client.ts` configured via `NEXT_PUBLIC_API_URL`.

### 2. Backend (`/server`)
- **Framework**: Express.js
- **Language**: TypeScript (Strict Mode)
- **Database ORM**: Mongoose (MongoDB)
- **Security**: Helmet, CORS origin restriction, request payload limits, safe error handler (no stack traces in production).
- **Structure**:
  ```text
  server/
  └── src/
      ├── config/       # Environment & Database connection managers
      ├── controllers/  # Route controller handlers
      ├── middleware/   # Error handling & 404 middleware
      ├── models/       # Mongoose Schemas (Phase 2)
      ├── routes/       # API router definitions
      ├── services/     # Business logic & LLM services (Phase 2)
      ├── utils/        # Logger & utility helpers
      ├── validators/   # Zod request validators (Phase 2)
      ├── app.ts        # Express app initialization
      └── server.ts     # HTTP server listener
  ```

---

## 🗄️ Database Connection & Configuration

The backend uses **Mongoose** to establish connection with **MongoDB**. Connection status is monitored and exposed via the health endpoint (`connected`, `connecting`, `disconnected`).

- **Default Local URI**: `mongodb://127.0.0.1:27017/hiremind-ai`
- Connection configuration resides in `server/src/config/db.ts`.

---

## 🚀 Local Development Setup

### Prerequisites
- **Node.js**: v18.0 or higher
- **npm**: v9.0 or higher
- **MongoDB**: Local instance running on port 27017, or MongoDB Atlas connection string.

---

### Step 1: Install Dependencies

1. **Frontend Dependencies**:
   ```bash
   npm install
   ```

2. **Backend Dependencies**:
   ```bash
   cd server
   npm install
   cd ..
   ```

---

### Step 2: Environment Configuration

1. **Frontend Environment**:
   Copy `.env.example` to `.env.local`:
   ```bash
   NEXT_PUBLIC_API_URL="http://localhost:5000/api"
   ```

2. **Backend Environment**:
   Copy `server/.env.example` to `server/.env`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://127.0.0.1:27017/hiremind-ai
   CLIENT_URL=http://localhost:3000
   JWT_SECRET=dev_jwt_secret_hiremind_ai_2026
   GEMINI_API_KEY=your_gemini_api_key
   ```

---

### Step 3: Run Development Servers

1. **Start Backend API Server**:
   ```bash
   cd server
   npm run dev
   ```
   *Runs on `http://localhost:5000`*

2. **Start Frontend Next.js Server**:
   ```bash
   npm run dev
   ```
   *Runs on `http://localhost:3000`*

---

## 🏥 Health Endpoint

The backend exposes an operational health monitor:

- **Endpoint**: `GET /api/health`
- **URL**: `http://localhost:5000/api/health`
- **Response Format**:
  ```json
  {
    "success": true,
    "service": "HireMind AI API",
    "status": "healthy",
    "timestamp": "2026-08-14T10:44:00.000Z",
    "environment": "development",
    "database": {
      "status": "connected",
      "connected": true,
      "host": "127.0.0.1",
      "name": "hiremind-ai"
    }
  }
  ```

---

## 📜 Development Commands

### Backend (`/server`)
- `npm run dev`: Launch backend with live reloading (`ts-node-dev`)
- `npm run build`: Compile TypeScript into `dist/`
- `npm run start`: Launch compiled production server (`node dist/server.js`)
- `npm run lint`: Run ESLint across `src/`

### Frontend (`/`)
- `npm run dev`: Launch Next.js dev server
- `npm run build`: Compile Next.js production build
- `npm run lint`: Run ESLint checks

---

## 🛣️ Roadmap

- [x] **Phase 1**: Express Backend Foundation + Database Connection + Health Endpoint + Frontend API Abstraction
- [ ] **Phase 2**: Authentication (JWT), User & Role Models (Recruiter, Candidate, Admin), Job Requisitions, Applications
- [ ] **Phase 3**: AI Service Layer (Resume Parsing, Gemini Integration, Vector Matcher)
- [ ] **Phase 4**: Enterprise ATS Integrations & Real-time Collaboration Copilot
