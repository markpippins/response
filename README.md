# Pippins Career Suite — Full-Stack AI Job Pipeline & Recruiter CRM

**Pippins Career Suite** is a full-stack job application tracking, recruiter CRM, resume vault, and automated follow-up platform powered by **Gemini 2.5 Flash AI** and **Google Workspace integrations** (Google Contacts, Google Calendar, and Gmail).

---

## ✨ Key Features

- **Job Pipeline Kanban & Grid Dashboard**: Track applications across stages (*Applied*, *Recruiter Screen*, *Technical Interview*, *Offer*, *Rejected*) with priority flags, target compensation, and timeline logging.
- **AI Job Description Analyzer (`@google/genai`)**: Paste any job description to extract high-priority ATS keywords, compute candidate match scores (0–100%), and generate tailored resume headlines using Gemini 2.5 Flash.
- **Recruiter Contact List & Google Contacts Sync**: Manage recruiter relationships, log touchpoints, and sync contacts with Google Workspace.
- **Automated Follow-Up Manager & Gmail Integration**: Configure smart follow-up rules (e.g., alert after 7 days without reply) and send follow-up emails with default resume PDFs directly through Gmail.
- **Resume & CV Version Vault**: Upload, inspect, and tag tailored PDF/DOCX resumes for specific target roles.
- **Global Header Search**: Filter job applications and recruiter profiles instantly across all tabs by company name, role, recruiter, or status.

---

## 🏗️ Architecture & Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS (v4), Lucide React icons
- **Backend / API**: Express.js (`server.ts`) running on port `3000` with Vite middleware for development and static distribution serving in production
- **AI Integration**: Official `@google/genai` TypeScript SDK (`gemini-2.5-flash`)
- **OAuth / Integrations**: Google Workspace OAuth for Gmail, Calendar, and Google Contacts APIs

---

## 🚀 Local Development Setup

### 1. Prerequisites

- **Node.js**: `v20.x` or higher recommended
- **npm**: `v10.x` or higher

### 2. Clone & Install Dependencies

```bash
# Clone your repository
git clone <your-repo-url>
cd pippins-career-suite

# Install npm packages
npm install
```

### 3. Configure Environment Variables

Copy the example environment file `.env.example` to `.env`:

```bash
cp .env.example .env
```

Open `.env` and set your configuration values:

```env
# Required for Gemini AI Job Description keyword extraction & candidate matching
GEMINI_API_KEY="your_actual_gemini_api_key_here"

# The base URL where your app is running locally
APP_URL="http://localhost:3000"
```

> **Tip**: You can get a free Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

---

## 💻 Running the App Locally

### Development Server (with Hot Reload / tsx)

Start the full-stack development server (Express backend + Vite frontend middleware):

```bash
npm run dev
```

Open your browser and navigate to:
```
http://localhost:3000
```

---

## 📦 Production Build & Local Preview

To test the production bundle locally:

```bash
# 1. Compile frontend assets into /dist and bundle server.ts to dist/server.cjs
npm run build

# 2. Launch the compiled production server
npm run start
```

The server will bind to `http://localhost:3000` and serve both the Express `/api/*` endpoints and the built frontend SPA.

---

## 🔌 API Reference & Endpoints

| Method | Route | Description |
|---|---|---|
| `GET` | `/api/health` | Health check endpoint |
| `POST` | `/api/ai/analyze-jd` | Uses Gemini 2.5 Flash to analyze job descriptions & return ATS keywords + score |
| `GET` | `/api/oauth/status` | Returns Google Workspace OAuth authentication state |
| `POST` | `/api/contacts/sync` | Syncs a recruiter contact with Google Contacts |
| `POST` | `/api/calendar/events` | Creates an interview/follow-up event on Google Calendar |
| `POST` | `/api/gmail/send` | Sends a follow-up email with attached resume via Gmail API |

---

## 📁 Project Structure

```text
├── server.ts                    # Express API server & Vite development middleware
├── src/
│   ├── main.tsx                 # Client application entry point
│   ├── App.tsx                  # Main Career Suite controller & navigation tabs
│   ├── types.ts                 # Global TypeScript interfaces (Application, Recruiter, ResumeFile)
│   └── components/
│       ├── ApplicationDashboard.tsx     # Job Pipeline Kanban & Grid views
│       ├── RecruiterContactList.tsx     # Recruiter CRM & Google Contacts sync
│       ├── RecruiterFollowUpManager.tsx # Follow-up rules & Gmail sender
│       └── ResumeManager.tsx            # Resume PDF vault & ATS keywords
├── .env.example                 # Template for required environment variables
├── package.json                 # Project scripts and dependencies
└── tsconfig.json                # TypeScript configuration
```

---

## 📄 License

MIT License. Built with Google AI Studio & Gemini 2.5 Flash.
