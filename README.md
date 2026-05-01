# Team Task Manager - Production-Ready SaaS

An advanced, highly-reactive Full-Stack Task & Project Management application designed for dynamic execution teams. Employs a robust Role-Based Access Control (RBAC) security paradigm alongside a zero-latency, Optimistic UI drag-and-drop Kanban engine.

---

## 🚀 Core Features

### 🔥 Native State-Driven Kanban Flow
- Fully robust **HTML5 Drag-and-Drop System** built extensively directly in React without bloated external dependencies. 
- Automatically groups database elements into `TODO`, `IN_PROGRESS`, and `DONE` states.
- **Optimistic UI Data Sync**: Dragging task drops triggers seamless state mutation locally before secure silent API validations execute, creating immediate native performance.

### 🔐 Multi-Tier Authorization (RBAC + JWT)
- Encrypted password hashing (`bcryptjs`) & stateful JWT cookies.
- **Admin Root Privilege**: Generate tasks universally, spawn new projects, map targets to specific node operators natively.
- **Strict Member Bounds**: Standard members are fully gated. They process ONLY explicitly assigned arrays, and the backend brutally rejects attempts to modify arrays/targets falling outside localized jurisdictions. Members can specifically only process `Status` and dynamic `Timeline (deadline)` scopes.

### ⏳ Dynamic Analytical Overdue Logics
- Live local-system deadline parsing computes and aggressively highlights overdue statuses natively if `Time > Target & Status != 'DONE'`.
- Natively integrated `<input type="date">` interactive fields inside Kanban Arrays triggering immediate local sync and overdue mathematical testing logic directly.

### 📊 Matrix Activity Tracking (Dashboard)
- Tracks comprehensive database actions converting generic DB logs via `created_at` / `updated_at` timestamps into visually distinct timeline UI structures natively.
- Generates fully responsive dynamic vector charts processing active vs complete task throughput via `Recharts`.

---

## ⚙️ Technology Stack Componentization

**Frontend Engine**: 
- **React (v18+)** through **Vite** pipeline configuration.
- **Tailwind CSS v4** (Brutalist, high-contrast UX patterns structure) + **Lucide React** vectors.
- Native `fetch`/`Axios` wrapper pipelines logic handling bearer JWT injections natively.

**Backend Architecture**:
- **Node.js** + **Express** providing a modular REST execution pipeline.
- Flexible **MongoDB** via Mongoose models.

---

## 🛠 Project Blueprint & Flow

```text
team-task-manager/
├── backend/
│   ├── config/          # MongoDB connection pipelines
│   ├── controllers/     # Execution logic (Auth, Projects, Tasks)
│   ├── middleware/      # JWT authorization & General Error tracking
│   ├── models/          # DB Schemas (User, Project, Task)
│   ├── routes/          # REST endpoints mapping
│   └── server.js        # Core Express app
└── frontend/
    ├── src/
    │   ├── api/         # Axios global configurations
    │   ├── components/  # Navbars, Reusable components
    │   ├── context/     # Global Authentication Provider
    │   ├── pages/       # Dashboard, Kanban Matrix, Projects Board
    │   ├── App.jsx      # Root routing layer
    │   └── main.jsx     # Root rendering tree
    └── vite.config.js   
```

---

## 💻 Local Environment Setup

### 1. Backend Spin-Up
```bash
cd backend
npm install
# Ensure you configure your .env variables (MONGO_URI, JWT_SECRET, PORT)
npm start    # Or map it to npm run dev if nodemon is configured
```

### 2. Frontend Node Engine Spin-Up
```bash
cd frontend
npm install
npm run dev
```

Your localized tracking server will boot to `http://localhost:5173`. 
Register an absolute `Admin` via the secure `/signup` UI layout and process targets efficiently.
