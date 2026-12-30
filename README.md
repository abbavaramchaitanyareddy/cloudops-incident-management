# CloudOps — Cloud Infrastructure & Incident Management System

A full-stack MERN (MongoDB, Express.js, React, Node.js) cloud incident management platform designed for DevOps, SRE, and engineering teams to report, triage, assign, monitor, and resolve technical incidents.

Built as a Software Developer Intern technical assessment project for **Frigga Cloud Labs**.

---

## 1. Project Description

**CloudOps** is a SaaS-style operations dashboard that centralizes incident tracking across cloud infrastructure services (Compute, Database, Networking, Security, Storage, Kubernetes, CI/CD, API Gateway, and Monitoring). It combines secure JWT authentication, role-based access control (`ADMIN` and `DEVELOPER`), real-time MongoDB aggregations, interactive Recharts visualizations, and full incident lifecycle management.

## 2. Problem Statement

Engineering teams managing distributed cloud infrastructure often rely on scattered chat messages, spreadsheets, or ad-hoc tickets to track outages and degradations. This leads to:

- Poor visibility into active **CRITICAL** and **HIGH** priority incidents.
- Unclear ownership and duplicated investigation effort.
- Missing root-cause and resolution documentation after outages are fixed.
- Lack of role-based governance over who can modify or delete incident records and manage team access.

## 3. Project Objectives

- Provide a centralized, responsive web platform to create, assign, track, and resolve incidents.
- Deliver actionable operational KPIs (total, open, in-progress, resolved, critical count, resolution rate, average MTTR, and 14-day velocity trend).
- Enforce secure authentication (`bcryptjs` + JWT) and role-based authorization (`ADMIN` / `DEVELOPER`).
- Follow modular, maintainable REST API and React component architecture ready for cloud deployment.
- Validate core backend behavior with automated **Jest + Supertest** integration tests.

## 4. Key Features

- **Authentication & Session Security**: Registration, login, logout, password hashing with `bcryptjs` (salt rounds: 12), JWT bearer tokens, protected routes, input validation (`express-validator`), and rate limiting on `/api/auth`.
- **Operations Dashboard**: Live KPI cards, Priority Distribution bar chart, Incident Status donut chart, 14-day Reported vs Resolved velocity area chart, Top Categories breakdown, average resolution time (MTTR), and Recent Incidents table.
- **Incident Lifecycle Management**: Create, view details, edit, delete, assign ownership, update environment/category/priority/status, quick status transitions on the details page, and resolution notes.
- **Search, Filtering, Sorting & Pagination**: Search by title, incident key (`INC-xxxx`), or affected service; filter by status, priority, and category; sort by newest or oldest; paginated table results.
- **User Profile**: View personal role, join date, last login, and incident activity stats; update name, email, department, and job title.
- **Admin User Management**: View all users with incident workloads, promote/demote roles (`ADMIN` / `DEVELOPER`), activate/deactivate accounts, and remove users (with self-protection guards).
- **UX Polish**: Dark navy SaaS sidebar, clean light canvas, responsive desktop/tablet/mobile layouts, loading skeletons, empty states, toast notifications, confirmation dialogs, and error boundary.

## 5. Technologies Used

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 5, JavaScript (ES Modules), Tailwind CSS 3, React Router DOM 6, Axios, Recharts 2, Lucide React |
| **Backend** | Node.js (>=18), Express.js 4, REST API, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`, `express-rate-limit`, `morgan` |
| **Database** | MongoDB Atlas, Mongoose ODM 8 |
| **Testing** | Jest 29, Supertest 7, `mongodb-memory-server` 9 |
| **Deployment** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |
| **Tooling** | Git, GitHub, Google Antigravity IDE, Code0 VS Code Extension (see [CODE0_USAGE.md](./CODE0_USAGE.md)) |

## 6. Application Architecture

```mermaid
flowchart LR
    U[Engineer / Admin Browser] -->|HTTPS| FE[React + Vite SPA\nVercel]
    FE -->|REST JSON + Bearer JWT| API[Express.js API\nRender]

    subgraph Backend Layers
        API --> MW[Middleware\nHelmet / CORS / Auth / RBAC / Validation]
        MW --> CTRL[Controllers\nAuth / Incidents / Dashboard / Users]
        CTRL --> ODM[Mongoose ODM]
    end

    ODM -->|TLS Connection| DB[(MongoDB Atlas\nUsers & Incidents)]
```

### Role-Based Access Control (RBAC) Matrix

| Capability | `DEVELOPER` | `ADMIN` |
| :--- | :---: | :---: |
| View dashboard stats & incident directory | ✅ | ✅ |
| Create new incidents | ✅ | ✅ |
| Edit own created or assigned incidents | ✅ | ✅ |
| Edit any team incident | ❌ (`403`) | ✅ |
| Delete own created incidents | ✅ | ✅ |
| Delete any team incident | ❌ (`403`) | ✅ |
| View & update own profile (no role escalation) | ✅ | ✅ |
| Manage all users (`GET /api/users`, role, active status, delete) | ❌ (`403`) | ✅ |

## 7. Folder Structure

```text
cloudops-incident-management/
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── charts/        # PriorityChart, StatusChart, TrendChart
│   │   │   ├── common/        # Badges, ConfirmDialog, EmptyState, LoadingSkeleton, Pagination, StatCard, ErrorBoundary
│   │   │   ├── incidents/     # IncidentForm
│   │   │   └── navigation/    # Sidebar, Topbar
│   │   ├── context/           # AuthContext, ToastContext
│   │   ├── hooks/             # useAuth
│   │   ├── layouts/           # AppLayout
│   │   ├── pages/             # Login, Register, Dashboard, Incidents, Create, Details, Edit, Profile, AdminUsers, NotFound
│   │   ├── services/          # api, authService, dashboardService, incidentService, userService
│   │   ├── utils/             # constants, formatters
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── incidentController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── validateMiddleware.js
│   ├── models/
│   │   ├── Incident.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── incidentRoutes.js
│   │   └── userRoutes.js
│   ├── tests/
│   │   ├── auth.test.js
│   │   ├── dashboard.test.js
│   │   ├── db.test.js
│   │   ├── incidents.test.js
│   │   ├── setup.js
│   │   └── users.test.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── seedData.js
│   ├── .env.example
│   ├── app.js
│   ├── jest.config.js
│   ├── package.json
│   └── server.js
├── .gitignore
├── CODE0_USAGE.md
├── README.md
└── render.yaml
```

## 8. Database Schema

### `User` Collection

| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `name` | String | Required, 2–80 chars, trimmed |
| `email` | String | Required, unique, lowercase, validated regex |
| `password` | String | Required, min 8 chars, `select: false`, bcrypt hashed |
| `role` | String | Enum: `ADMIN`, `DEVELOPER` (default: `DEVELOPER`) |
| `department` | String | Default: `Platform Engineering` |
| `jobTitle` | String | Default: `Cloud Engineer` |
| `isActive` | Boolean | Default: `true` |
| `lastLoginAt` | Date | Updated on successful sign-in |
| `createdAt` / `updatedAt` | Date | Managed by Mongoose `timestamps: true` |

### `Incident` Collection

| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `incidentKey` | String | Auto-generated unique identifier (e.g., `INC-1001`) |
| `title` | String | Required, 5–160 chars |
| `description` | String | Required, 10–4000 chars |
| `category` | String | Enum: `Compute`, `Database`, `Networking`, `Security`, `Storage`, `Kubernetes`, `CI/CD`, `API Gateway`, `Monitoring`, `Other` |
| `priority` | String | Enum: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` |
| `status` | String | Enum: `OPEN`, `IN_PROGRESS`, `RESOLVED` |
| `environment` | String | Enum: `Production`, `Staging`, `Development` |
| `affectedService` | String | Optional service name |
| `assignedTo` | ObjectId | Ref `User` (nullable) |
| `createdBy` | ObjectId | Ref `User`, required |
| `resolutionNotes` | String | Optional RCA / remediation summary |
| `resolvedAt` | Date | Automatically set when status becomes `RESOLVED` |
| `createdAt` / `updatedAt` | Date | Managed by Mongoose `timestamps: true` |

## 9. API Endpoint Documentation

All protected endpoints require header: `Authorization: Bearer <token>`.

### Health Check
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API and MongoDB connection status |

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new `DEVELOPER` account |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/api/auth/me` | Private | Retrieve currently authenticated user |

### Incidents
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/incidents` | Private | List incidents (`search`, `status`, `priority`, `category`, `environment`, `sort=newest\|oldest`, `page`, `limit`) |
| `POST` | `/api/incidents` | Private | Create a new incident |
| `GET` | `/api/incidents/:id` | Private | Get single incident + `permissions` object |
| `PUT` | `/api/incidents/:id` | Private | Update incident (`ADMIN`, creator, or assignee) |
| `DELETE` | `/api/incidents/:id` | Private | Delete incident (`ADMIN` or creator) |

### Dashboard
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | Private | Aggregated KPI summary, priority/status/category/trend series, and recent incidents |

### Users
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users/assignees` | Private | Active users list for assignment dropdowns |
| `GET` | `/api/users/profile` | Private | Current user profile and personal incident stats |
| `PUT` | `/api/users/profile` | Private | Update own profile metadata |
| `GET` | `/api/users` | Admin | List all users with incident workloads |
| `PATCH` | `/api/users/:id` | Admin | Update user role, active status, or metadata |
| `DELETE` | `/api/users/:id` | Admin | Remove user account and unassign incidents |

## 10. Installation Instructions

### Prerequisites
- Node.js `v18+` and npm `v9+`
- MongoDB Atlas cluster URI (free M0 tier works)
- Git

### Clone & Install Dependencies

```bash
git clone https://github.com/<your-username>/cloudops-incident-management.git
cd cloudops-incident-management

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

## 11. Environment Variable Setup

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and fill in your values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/cloudops?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

> **Security Note:** Never commit `.env` files or secrets to Git. Both `server/.env` and `client/.env` are excluded via `.gitignore`.

## 12. How to Run Backend

```bash
cd server
npm run dev       # Development with nodemon
# or
npm start         # Standard start
```

Optional — Seed development demo data (requires valid `MONGO_URI` in `server/.env` and `NODE_ENV != production`):

```bash
cd server
npm run seed      # Creates 1 admin, 1 developer, and 12 realistic incidents
```

Default **development-only** demo credentials (override via `SEED_*` env vars and **change passwords immediately before any real deployment**):
- **Admin**: `admin@cloudops.dev` / `ChangeMeAdmin!123`
- **Developer**: `developer@cloudops.dev` / `ChangeMeDev!123`

## 13. How to Run Frontend

```bash
cd client
npm run dev       # Starts Vite dev server at http://localhost:5173
npm run build     # Builds production bundle into client/dist/
npm run preview   # Previews the production build locally
```

## 14. How to Run Tests

Backend tests use **Jest**, **Supertest**, and an isolated in-memory MongoDB instance (`mongodb-memory-server`), so no external database URI is required to run tests:

```bash
cd server
npm test
npm run test:coverage
```

## 15. Screenshots

Add screenshots of the running application before final assessment submission:

- `docs/screenshots/dashboard.png` — Operations Dashboard (KPI cards & Recharts)
- `docs/screenshots/incidents.png` — Incident Management Table & Filters
- `docs/screenshots/incident-details.png` — Incident Details & Resolution Notes
- `docs/screenshots/admin-users.png` — Admin User Management

*(Screenshots can be captured locally once connected to a live MongoDB Atlas cluster and seeded.)*

## 16. GitHub Repository Information

- **Repository Name**: `cloudops-incident-management`
- **Branch**: `main`
- **Visibility**: Public (when pushed)
- **URL**: `https://github.com/Sireesha1602/cloudops-incident-management` *(verify after pushing)*

## 17. Deployment Instructions

### Database (MongoDB Atlas)
1. Create a free M0 cluster in MongoDB Atlas.
2. Add a database user with read/write privileges.
3. Configure Network Access IP allowlist (e.g., `0.0.0.0/0` for Render dynamic egress IPs).
4. Copy the connection string into `MONGO_URI`.

### Backend (Render)
1. Connect the GitHub repository in Render.
2. Use the included `render.yaml` Blueprint or configure manually:
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Health Check Path: `/api/health`
3. Set environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRE=7d`, `CLIENT_URL=https://<your-vercel-domain>.vercel.app`.

### Frontend (Vercel)
1. Import the GitHub repository into Vercel.
2. Set **Root Directory** to `client`.
3. Build Command: `npm run build` | Output Directory: `dist`.
4. Add environment variable: `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
5. `client/vercel.json` is pre-configured for React Router SPA rewrites and security headers.

## 18. Known Limitations

- Real-time updates use manual refresh and route-level fetching rather than WebSockets/SSE.
- No email/Slack/PagerDuty alert dispatch on `CRITICAL` incident creation.
- Password reset ("Forgot Password") and MFA are not implemented in this version.
- Incident audit history/comment timeline is not yet separated from `resolutionNotes`.
- Local MongoDB Atlas credentials are required to run the full end-to-end app and seed script against a live database.

## 19. Future Enhancements

- WebSocket (`Socket.IO`) live incident feed and toast alerts.
- Dedicated comment threads and immutable incident audit log timeline.
- Automated SLA countdown timers and escalation policies.
- Webhook integrations for Slack, Discord, PagerDuty, and email notifications.
- Prometheus/Grafana webhook ingestion endpoint to auto-create incidents from alerts.
- Frontend E2E tests using Playwright or Cypress.

## 20. Assessment Documentation

- AI-assisted development log template: [CODE0_USAGE.md](./CODE0_USAGE.md)
