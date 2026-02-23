# Company Admin Dashboard System — Implementation Plan

## Scope
This document maps the Admin Dashboard requirements to the current WorkSphere codebase and defines delivery phases.

## Current Status (as of 2026-02-21)
- Frontend already contains role-based dashboards and admin module pages.
- Backend already contains a company-scoped admin controller at `/api/admin` with role checks.
- Company isolation is enforced by `X-Company-Id` and server-side company ownership checks.

## Completed in this iteration
### Backend
- Added manager CRUD and team assignment endpoints:
  - `PUT /api/admin/managers/{id}`
  - `DELETE /api/admin/managers/{id}`
  - `PUT /api/admin/managers/{id}/team`
- Added department update/delete endpoints:
  - `PUT /api/admin/departments/{id}`
  - `DELETE /api/admin/departments/{id}`
- Added missing read endpoints expected by frontend:
  - `GET /api/admin/attendance/policy`
  - `GET /api/admin/leave/policy`
  - `GET /api/admin/company-settings`
  - `GET /api/admin/payroll/summary`
- Added dashboard widgets summary endpoint:
  - `GET /api/admin/dashboard-home`
- Added employee active flag support in entity.

### Frontend
- Added manager admin-service APIs:
  - `updateManager(...)`
  - `deleteManager(...)`
  - `assignManagerTeam(...)`
- Aligned document upload API payload with backend document schema.

## API Baseline
### Authentication
- `POST /api/auth/login`
- `POST /api/auth/logout`

### Employees
- `POST /api/admin/employees`
- `GET /api/admin/employees`
- `PUT /api/admin/employees/{id}`
- `DELETE /api/admin/employees/{id}`

### Managers
- `POST /api/admin/managers`
- `GET /api/admin/managers`
- `PUT /api/admin/managers/{id}`
- `DELETE /api/admin/managers/{id}`
- `PUT /api/admin/managers/{id}/team`

### Departments
- `POST /api/admin/departments`
- `GET /api/admin/departments`
- `PUT /api/admin/departments/{id}`
- `DELETE /api/admin/departments/{id}`

### Attendance
- `POST /api/admin/attendance/policy`
- `GET /api/admin/attendance/policy`
- `GET /api/admin/attendance/report`

### Leave
- `POST /api/admin/leave/policy`
- `GET /api/admin/leave/policy`
- `PUT /api/admin/leave/approve/{id}`

### Payroll
- `POST /api/admin/payroll/generate`
- `GET /api/admin/payroll/report`
- `GET /api/admin/payroll/summary`

### Tasks
- `POST /api/admin/tasks`
- `GET /api/admin/tasks`

### Requests
- `GET /api/admin/requests`
- `PUT /api/admin/requests/approve/{id}`

### Documents
- `POST /api/admin/documents`
- `GET /api/admin/documents`

### Performance
- `POST /api/admin/performance/review`
- `GET /api/admin/performance`

### Reports/Analytics
- `GET /api/admin/reports`
- `GET /api/admin/dashboard-home`

### Announcements
- `POST /api/admin/announcements`
- `GET /api/admin/announcements`

### Company Settings
- `PUT /api/admin/company-settings`
- `GET /api/admin/company-settings`

### Roles & Permissions
- `POST /api/admin/roles`
- `GET /api/admin/roles`

### Subscription
- `GET /api/admin/subscription`
- `PUT /api/admin/subscription/update`

## Next Delivery Phases
### Phase 1 (Core Security Hardening)
- Replace header-only auth with signed JWT validation.
- Extract user role/company from JWT claims, not request headers.
- Add password hashing and real login lookup.

### Phase 2 (Workflow Completeness)
- Add reject endpoints for leave/requests.
- Add update/delete for tasks, announcements, roles.
- Add employee bulk import (CSV/XLSX).

### Phase 3 (Files & Documents)
- Add multipart upload endpoint.
- Persist metadata + storage URL.
- Add file type/size/content scanning policy.

### Phase 4 (Reporting & Analytics)
- Add date-range filters to reports.
- Add chart-oriented aggregate endpoints.
- Add export services (CSV/PDF).

### Phase 5 (Platform Maturity)
- Audit logs for admin actions.
- Rate limits and request tracing.
- Integration tests for tenant data isolation.

## Notes
- Admin can only manage same-company records.
- Admin has no platform-level control endpoints.
- Multi-tenant protection must remain mandatory in all new APIs.
