# WorkSphere Frontend

React + Vite frontend for WorkSphere (Workforce & Request Management System), designed as a modern SaaS dashboard UI.

## Tech Stack

- React (JavaScript)
- React Router
- Axios
- Recharts
- Standard CSS

## Setup

```bash
cd frontend
npm install
npm run dev
```

Open: `http://localhost:5173`

## API Base URL

Configured in `src/services/api.js`:

`http://localhost:8080/api`

## Routes

- `/login`
- `/dashboard`
- `/users`
- `/requests`
- `/assignments`
- `/settings`

## Notes

- Login is future-ready for backend auth (`POST /auth/login`).
- If backend auth is not ready, a local dev fallback session is created.
- All modules are scaffolded for backend integration with Spring Boot REST APIs.
