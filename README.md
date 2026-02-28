# CipherSQLStudio

> A browser-based SQL learning platform where students practice SQL queries against pre-configured assignments with real-time PostgreSQL execution and AI-powered hints.

---

## ✨ Features

- 📋 **Assignment Listing** — Browse assignments by difficulty (Beginner → Advanced) with search & filter
- ✍️ **Monaco Editor** — Professional SQL editor with syntax highlighting, autocomplete, JetBrains Mono font
- ⚡ **Real-time Execution** — Queries run against isolated PostgreSQL schemas per request (sandboxed & auto-cleaned)
- 🗃️ **Sample Data Viewer** — Tabbed view of all tables and their schemas for each assignment
- 💡 **AI Hints** — Gemini-powered hints that guide, never reveal the solution
- 🔐 **Optional Auth** — JWT-based login/signup with MongoDB persistence
- 📱 **Mobile-first** — Responsive at 320px, 641px, 1024px, 1281px breakpoints

---

## 🗂️ Project Structure

```
Cipher school/
├── backend/
│   └── src/
│       ├── config/         db.js (PostgreSQL pool), mongoose.js
│       ├── models/         Assignment.js, UserProgress.js, User.js
│       ├── routes/         assignmentRoutes.js, executeRoutes.js, hintRoutes.js, authRoutes.js
│       ├── middleware/     sanitize.js, auth.js, errorHandler.js
│       ├── scripts/        seedAssignments.js
│       └── server.js
│
└── frontend/
    └── src/
        ├── components/
        │   ├── Navbar/            Sticky glassmorphism navbar
        │   ├── AssignmentCard/    Card with difficulty badge & hover glow
        │   ├── Editor/            Monaco SQL editor wrapper
        │   ├── ResultsPanel/      Query results table / error display
        │   ├── SampleDataViewer/  Tabbed table schema viewer
        │   └── HintModal/         AI hint overlay
        ├── pages/
        │   ├── AssignmentsPage/   Hero + grid of assignment cards
        │   ├── AttemptPage/       2-column workspace (stacks on mobile)
        │   ├── LoginPage/         JWT login form
        │   └── RegisterPage/      Registration form
        ├── context/    AuthContext.jsx
        ├── services/   api.js (Axios)
        └── styles/     _variables.scss, _mixins.scss, _reset.scss, main.scss
```

---

## 🔄 Data-Flow Diagram

```
User clicks "Execute Query"
         │
         ▼
[1] React AttemptPage
    │ — Reads query from Monaco Editor state
    │ — Calls executeQuery(assignmentId, query, sessionId)
         │
         ▼
[2] api.js (Axios POST /api/execute)
    │ — Attaches JWT Bearer token if user is logged in
    │ — Sends { assignmentId, query, sessionId }
         │
         ▼
[3] Express Backend — executeRoutes.js
    │ — sanitizeQuery() blocks DROP/TRUNCATE/ALTER/CREATE etc.
    │ — Ensures query starts with SELECT
         │
         ▼
[4] MongoDB (Assignment lookup)
    │ — getAssignment(assignmentId)
    │ — Returns sampleTables[] with columns & rows
         │
         ▼
[5] PostgreSQL (Sandbox)
    │ — pg.connect() — gets client from pool
    │ — BEGIN transaction
    │ — CREATE SCHEMA ws_<uuid>
    │ — SET search_path TO ws_<uuid>
    │ — CREATE TABLE + INSERT rows (from assignment data)
    │ — SET statement_timeout = 5000
    │ — Execute user query → result rows
    │ — ROLLBACK (drops schema, no trace left)
    │ — client.release()
         │
         ▼
[6] Response to frontend
    │ — { success, data: { columns[], rows[], rowCount, executionTime } }
    │   OR { success: false, error: "..." }
         │
         ▼
[7] ResultsPanel state update
    │ — setResult(response)
    │ — React re-renders table or error message
         │
         ▼
[8] MongoDB (UserProgress — fire & forget)
    │ — Upsert attempt record (query, wasSuccessful, errorMessage)
    │ — Associates with userId or sessionId
         │
         ▼
[9] User sees results table displayed
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js v18+
- PostgreSQL 14+ (local or cloud)
- MongoDB Atlas account (free tier works)
- Gemini API key ([get one here](https://aistudio.google.com))

### 1. Clone & install

```bash
# Clone
git clone <your-repo-url>
cd "Cipher school"

# Install backend deps
cd backend
npm install

# Install frontend deps
cd ../frontend
npm install
```

### 2. Configure environment variables

**Backend** — copy `.env.example` to `.env`:
```env
PORT=5000
PG_HOST=localhost
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=yourpassword
PG_DATABASE=ciphersql_sandbox
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/ciphersqlstudio
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_key
CLIENT_ORIGIN=http://localhost:5173
```

**Frontend** — copy `.env.example` to `.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 3. Set up PostgreSQL

```sql
-- Run in psql
CREATE DATABASE ciphersql_sandbox;
```

### 4. Seed assignments

```bash
cd backend
npm run seed
# ✅ Seeded 5 assignments
```

### 5. Start the servers

```bash
# Terminal 1 – Backend
cd backend
npm run dev

# Terminal 2 – Frontend
cd frontend
npm run dev
```

Open: http://localhost:5173

---

## 🛠️ Technology Choices

| Component | Technology | Why |
|-----------|------------|-----|
| Frontend | React 18 + Vite | Fast HMR, required by spec |
| Styling | Vanilla SCSS | BEM-style modules, variables, mixins, nesting |
| Code Editor | @monaco-editor/react | VS Code experience in browser |
| Frontend Router | React Router v6 | Industry-standard SPA routing |
| API Client | Axios | Interceptors for JWT attachment |
| Backend | Node.js + Express | Lightweight, widely-known |
| Sandbox DB | PostgreSQL + pg | Isolated schema per execution, transactional rollback |
| Persistence DB | MongoDB + Mongoose | Flexible schema for assignments |
| LLM | Google Gemini 1.5 Flash | Fast, free tier available |
| Auth | JWT (jsonwebtoken) + bcryptjs | Stateless, secure |

---

## 🔐 Security

- SQL queries are validated: only `SELECT` allowed
- Blocked keywords: `DROP`, `TRUNCATE`, `ALTER`, `CREATE`, `GRANT`, `REVOKE`, `COPY`, etc.
- Every query runs in a `BEGIN...ROLLBACK` transaction — no data persists
- Separate PostgreSQL schema per request (`ws_<uuid>`) — complete isolation
- Statement timeout of 5 seconds prevents long-running queries
- Rate limiting: 100 requests per 15 minutes per IP
- Helmet.js security headers

---

## 🧪 API Reference

```
GET  /api/assignments          List all assignments
GET  /api/assignments/:id      Get one assignment with sampleTables
POST /api/execute              Execute a SQL query
POST /api/hint                 Get an AI hint for an assignment
POST /api/auth/register        Register a new user
POST /api/auth/login           Login
GET  /api/auth/me              Get current user (requires JWT)
GET  /api/health               Health check
```
