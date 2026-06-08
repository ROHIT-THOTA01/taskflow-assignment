<<<<<<< HEAD
# ⬡ TaskFlow API

> Scalable REST API with JWT Authentication, Role-Based Access Control, and React frontend.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Validation | express-validator |
| Security | helmet, cors, express-rate-limit |
| API Docs | Swagger UI (OpenAPI 3.0) + Postman |
| Frontend | React.js + React Router v6 + Axios |
| Deployment | Docker + Docker Compose |

---

## Quick Start (Local)

### Prerequisites
- Node.js v18+
- MongoDB running locally (or MongoDB Atlas URI)

### 1. Clone & Configure Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MONGODB_URI and a strong JWT_SECRET
npm install
npm run dev
```

Backend runs at: `http://localhost:5000`  
Swagger Docs: `http://localhost:5000/api/docs`

### 2. Start Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

## Docker Deployment

```bash
# Copy env file and set JWT_SECRET
cp .env.example .env

# Build and run everything
docker-compose up --build -d
```

Services:
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`
- MongoDB: `localhost:27017`

---

## API Reference

Base URL: `http://localhost:5000/api/v1`

### Authentication

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | ❌ | Register new user |
| POST | `/auth/login` | ❌ | Login → returns JWT |
| GET | `/auth/me` | ✅ | Get current user |
| POST | `/auth/logout` | ✅ | Logout |

### Tasks (CRUD)

| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/tasks` | ✅ | any | List tasks (own / all for admin) |
| POST | `/tasks` | ✅ | any | Create task |
| GET | `/tasks/:id` | ✅ | any | Get task by ID |
| PUT | `/tasks/:id` | ✅ | owner/admin | Update task |
| DELETE | `/tasks/:id` | ✅ | owner/admin | Delete task |

**Query Params for GET /tasks:** `status`, `priority`, `page`, `limit`, `sort`

### Admin

| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/admin/stats` | ✅ | admin | Platform statistics |
| GET | `/admin/users` | ✅ | admin | All users |
| PATCH | `/admin/users/:id/role` | ✅ | admin | Change user role |
| DELETE | `/admin/users/:id` | ✅ | admin | Delete user + their tasks |

### Response Format

```json
{
  "success": true,
  "message": "...",
  "data": { ... }
}
```

Error responses include `success: false` and a `message` field. Validation errors also include an `errors` array.

---

## Database Schema

### User
```
name        String (2-50 chars, required)
email       String (unique, required)
password    String (bcrypt hashed, never returned)
role        Enum: "user" | "admin"  (default: "user")
isActive    Boolean (default: true)
timestamps  createdAt, updatedAt
```

### Task
```
title        String (3-100 chars, required)
description  String (max 500 chars)
status       Enum: "todo" | "in-progress" | "done"  (default: "todo")
priority     Enum: "low" | "medium" | "high"  (default: "medium")
owner        ObjectId → User (required)
tags         [String]
dueDate      Date
timestamps   createdAt, updatedAt
Indexes: (owner, status), (owner, createdAt)
```

---

## Security Practices

- **Passwords**: bcrypt with cost factor 12 — never stored or returned in plaintext
- **JWT**: Signed with HS256, includes expiry (`JWT_EXPIRES_IN`), verified on every protected route
- **Rate Limiting**: Global 100 req/15min, Auth routes 20 req/15min
- **Helmet**: Sets secure HTTP headers (CSP, HSTS, X-Frame-Options, etc.)
- **CORS**: Restricted to `CLIENT_URL` origin only
- **Input Sanitization**: express-validator trims/normalizes all inputs
- **Payload Size**: JSON body limited to 10KB to prevent DoS
- **Role-based access**: Middleware verifies both authentication AND authorization separately
- **Mongoose**: `select: false` on password prevents accidental exposure

---

## Scalability Notes

### Horizontal Scaling
The API is **stateless** (JWT-based auth, no server-side sessions), making it trivially horizontally scalable behind a load balancer (AWS ALB, nginx upstream, etc.).

### Caching (Redis — optional enhancement)
```
GET /tasks  →  cache key: tasks:{userId}:{filters}  TTL: 60s
GET /admin/stats  →  cache key: admin:stats  TTL: 30s
Invalidate on: create/update/delete task
```

### Microservices Path
The modular structure allows splitting into:
- **Auth Service**: `/auth/*` routes → own deployment
- **Task Service**: `/tasks/*` routes → own deployment
- **Admin Service**: `/admin/*` routes → own deployment

Each service shares the same MongoDB cluster or gets its own database.

### Database Scaling
- MongoDB Atlas auto-scaling for reads (replica sets)
- Indexes on `(owner, status)` and `(owner, createdAt)` cover the most common query patterns
- For write-heavy workloads: MongoDB sharding on `owner` field

### API Versioning
All routes are prefixed `/api/v1/`. New breaking changes ship as `/api/v2/` while v1 stays live for backward compatibility.

---

## Project Structure

```
taskflow/
├── backend/
│   ├── src/
│   │   ├── config/        # DB + Swagger setup
│   │   ├── controllers/   # Business logic
│   │   ├── middleware/    # Auth, validation, error handling
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # Express routers + Swagger JSDoc
│   │   ├── utils/         # JWT helper
│   │   └── server.js      # App entry point
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # Navbar, TaskModal
│   │   ├── context/       # AuthContext (React Context + hooks)
│   │   ├── pages/         # Login, Register, Dashboard, Admin
│   │   └── utils/         # Axios API client
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── TaskFlow.postman_collection.json
```

---

## API Documentation

- **Swagger UI**: `http://localhost:5000/api/docs` (interactive, try-it-out enabled)
- **Postman**: Import `TaskFlow.postman_collection.json` — the Login request auto-saves the JWT token to `{{token}}` for all subsequent requests.
=======
# taskflow-assignment
>>>>>>> 31a74ccbb149acc7f448bacf1f572237998688bd
