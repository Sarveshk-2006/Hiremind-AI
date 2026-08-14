# HireMind AI — AI-Powered Recruitment & ATS

> **Hackathon Submission Foundation (PS-2: AI-Powered Recruitment & Applicant Tracking System)**

HireMind AI transforms traditional recruitment with intelligent candidate matching, explainable AI scoring, and an interactive AI hiring workflow. This repository contains the production-quality Next.js MVP foundation built for immediate deployment.

---

## 🎯 Problem Statement (PS-2)

Modern talent acquisition teams face enormous bottlenecks:
- Sorting manually through hundreds of unstructured resumes leads to fatigue and bias.
- Keyword-based search misses high-potential candidates with non-traditional skill descriptions.
- Traditional Applicant Tracking Systems (ATS) lack explainability, leaving recruiters unaware of why candidates are ranked in specific orders.

**HireMind AI** solves this by combining **Resume Intelligence**, **Explainable Candidate Matching**, and an **AI Hiring Agent** into a cohesive, recruiter-first workflow.

---

## ✨ Implemented Features (MVP Foundation)

### 1. Modern SaaS Landing Page (`/`)
- **Hero & Value Proposition**: High-impact messaging ("*Recruit Smarter. Hire Better.*").
- **Visual Statistics Showcase**: Key metrics demonstrating AI matching accuracy, screening speed, and workflow efficiency (without fabricated client testimonials).
- **Comprehensive Feature Grid**:
  - 📄 **AI Resume Intelligence**: Deep skill extraction & parsing visualization.
  - 🧠 **Explainable Candidate Matching**: Transparent reasoning behind match scores.
  - 🤖 **AI Hiring Agent**: Natural language prompt interface for candidate discovery.
  - 🎙️ **Interview Copilot**: Structured evaluation guides & real-time prompts.
  - 📊 **Skill Gap Analysis**: Actionable candidate capability mapping.
  - 📈 **Hiring Analytics**: Operational efficiency metrics.
- **Hiring Workflow Visualizer**: Interactive step-by-step pipeline (`Resume` → `AI Analysis` → `Candidate Matching` → `Interview` → `Assessment` → `Hire`).
- **Interactive Agent Showcase**: Live prompt simulator (`"Find my top React candidates"`) updating real-time candidate mockups.
- **Candidate Intelligence Card**: Interactive drawer showing match breakdown, strengths, skill gaps, and explainable AI insights.

### 2. Recruiter Dashboard Demo (`/demo`)
- **Interactive Recruiter Workspace**: Filter candidates by target roles (*Senior Full-Stack*, *AI Engineer*, *Lead Designer*).
- **Kanban Hiring Pipeline**: Visual candidate stage tracking (*Sourced*, *AI Screened*, *Interviewing*, *Assessment*, *Hired*).
- **AI Hiring Agent Console**: Run search queries like `"Show top candidates with AWS & Docker"` to immediately filter candidates based on local demonstration datasets.
- **Candidate Intelligence Drawer**: Full breakdown of candidate match metrics, strengths, skill gap analysis, and resume highlights.
- **Explicit Demo Watermarking**: All candidate records are clearly identified with **DEMO DATA** badges for complete compliance and transparency.

### 3. Transparent Platform Status Page (`/status`)
- Live system status overview displaying the operational state of the deployed platform:
  - **Frontend Core**: `Operational`
  - **Backend ATS API**: `Coming in next development phase`
  - **AI Intelligence Engine**: `Coming in next development phase`

---

## 🛠️ Tech Stack & Architecture

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS + Custom Design System tokens
- **Theme**: `next-themes` (Dark Mode & Light Mode support)
- **Icons**: `lucide-react`
- **UI Components**: High-end minimalist design inspired by modern tools like Linear & Ashby

---

## 🚀 Local Setup & Installation

### Prerequisites
- **Node.js**: v18.0 or higher
- **npm**: v9.0 or higher

### Installation Steps

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/Sarveshk-2006/Hiremind-ai.git
   cd Hiremind-ai
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Build for Production**:
   ```bash
   npm run build
   ```

5. **Start Production Build**:
   ```bash
   npm run start
   ```

---

## 🔒 Limitations & Transparency

- **Local Mock Data**: All candidate profiles, match scores, and AI responses on `/` and `/demo` are generated locally from static datasets clearly tagged as `DEMO DATA`.
- **No Backend APIs / Auth**: Authentication and external AI service integrations (e.g. OpenAI/Anthropic/Vector DB) are planned for Phase 2 and deliberately excluded from this foundation build to prevent fake API calls or security risks.

---

## 🛣️ Roadmap & Next Phases

- [ ] **Phase 2**: Python FastAPI backend integration with Vector Search (pgvector / Qdrant) for semantic resume indexing.
- [ ] **Phase 3**: Integration of LLM agents for automated candidate interview scheduling and interactive copilot.
- [ ] **Phase 4**: Enterprise ATS integrations (Greenhouse, Lever, Workday) and multi-tenant authentication.

---

## 📄 License

MIT License — free to use and modify for evaluation.
