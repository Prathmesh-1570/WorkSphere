# WorkSphere Frontend

WorkSphere is a modern React SaaS dashboard for workforce and request management.
It runs fully with mock data now and is prepared for Spring Boot API integration later.

## Stack

- React (Vite, JavaScript)
- React Router DOM
- Axios
- Recharts
- React Icons
- Context API
- Standard CSS (no Tailwind)

## Run Locally

```bash
cd frontend
npm install
npm run dev
```

App URL: `http://localhost:5173`

## Plan-Based Dashboards (Core Concept)

After login, WorkSphere detects the user’s **subscription plan** and loads the matching dashboard experience:

- **All-in-One**: Full suite (overview + scheduling + payroll + HR + analytics)
- **Scheduling**: Calendar, shifts, availability, reports
- **Payroll**: Payroll runs, approvals, salaries, taxes, reports
- **HR**: Attendance, leave, recruitment, performance, reports

If a user deep-links into a locked module, WorkSphere shows an **Upgrade modal** and routes them back to their plan’s home.

### How to try different plans

- **From the landing page**: click any pricing card CTA (it sets the plan during signup).
- **From the URL**: open `http://localhost:5173/register?plan=payroll` (or `scheduling`, `hr`, `all-in-one`).

## Demo logins

- Email: `admin@worksphere.com`
- Password: `admin123`

Additional demo:

- Email: `mira@worksphere.com`
- Password: `manager123` (defaults to the **HR** plan)

## Available Modules

- Authentication (login/register/remember me)
- Dashboard (KPIs, activity trends, performance charts)
- Employees (CRUD, search, filters, pagination)
- Departments (CRUD)
- Requests / Tasks (CRUD, priority + status tracking)
- Assignments (assign/update status)
- Scheduling (calendar view + workload tracking)
- Notifications (preview + mark as read)
- Reports & Analytics (filters + mock CSV/PDF export)
- Settings (profile, password placeholders, theme toggle)

## Mock API Mode vs Backend Mode

Axios base URL is configured in `src/services/api.js`:

`http://localhost:8080/api`

By default, the app uses mock-first services (`VITE_USE_MOCK_API=true` behavior).

To switch to backend mode, create `.env` in `frontend` and set:

```bash
VITE_USE_MOCK_API=false
```

Then ensure Spring Boot endpoints are available.

## Backend Integration Notes

- Keep route and payload shapes in services (`src/services/*.js`) aligned with backend DTOs.
- Replace/extend mock response handling with API responses incrementally module-by-module.
- Token auth is already wired through Axios request interceptor.
