# Frontend — RBAC Task Management UI

React + Vite single-page application for Admin and User task management.

## Structure

```text
frontend/
├── src/
│   ├── components/
│   │   └── PasswordInput.jsx   # Password field with show/hide eye toggle
│   ├── pages/
│   │   ├── LoginPage.jsx       # Unified RBAC login
│   │   ├── AdminDashboard.jsx  # Admin users & tasks management
│   │   └── UserDashboard.jsx   # User assigned tasks & edit modal
│   ├── api.js                  # Fetch client with Bearer JWT header
│   ├── App.jsx                 # Role-based routing (/login, /admin, /tasks)
│   ├── index.css
│   └── main.jsx
├── vite.config.js
└── .env.example
```

## Setup

1. Copy `.env.example` to `.env`:

   ```env
   VITE_API_URL=/api
   VITE_API_TARGET=http://localhost:5000
   ```

2. Install dependencies and start the dev server:

   ```bash
   npm install
   npm run dev
   ```

## Scripts

- `npm run dev` — Start Vite dev server on `http://localhost:5173`
- `npm run build` — Build production bundle to `dist/`
- `npm run lint` — Run `oxlint`
- `npm run preview` — Preview production build
