# Backend — RBAC Task Management API

Node.js + Express + PostgreSQL REST API with JWT authentication and Role-Based Access Control (`admin` and `user`).

## Structure

```text
backend/
├── middleware/
│   └── auth.js        # JWT authenticate & authorizeRoles RBAC middleware
├── routes/
│   ├── auth.js        # Login & current user
│   ├── users.js       # Admin user listing & creation
│   └── tasks.js       # Role-scoped task CRUD
├── db.js              # PostgreSQL Pool configuration
├── schema.sql         # SQL schema + seeded admin user
├── server.js          # Express entry point
└── .env.example
```

## Setup

1. Copy `.env.example` to `.env` and configure your PostgreSQL credentials and `JWT_SECRET`:

   ```env
   PORT=5000
   CLIENT_ORIGIN=http://localhost:5173
   PGHOST=localhost
   PGPORT=5432
   PGDATABASE=postgres
   PGUSER=postgres
   PGPASSWORD=your_password
   JWT_SECRET=your_secret
   JWT_EXPIRES_IN=8h
   ```

2. Run `schema.sql` against your PostgreSQL database:

   ```bash
   psql -U postgres -d postgres -f schema.sql
   ```

3. Install dependencies and start the server:

   ```bash
   npm install
   npm start        # or: npm run dev
   ```

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | Login with `{ email, password }`, returns JWT & user |
| `GET` | `/api/auth/me` | Authenticated | Returns current logged-in user |
| `GET` | `/api/users` | `admin` | List all users |
| `POST` | `/api/users` | `admin` | Create a new user (`admin` or `user`) |
| `GET` | `/api/tasks` | Authenticated | `admin`: all tasks; `user`: only assigned tasks |
| `POST` | `/api/tasks` | `admin` | Create and optionally assign a task |
| `PUT` | `/api/tasks/:id` | `admin` / assigned `user` | `admin`: edit all fields; `user`: edit own task `title`, `description`, `status` |
| `DELETE` | `/api/tasks/:id` | `admin` | Delete a task |

