# WorkSphere — Workforce & Request Management System (Day 1)

Monolithic backend foundation using Java Spring Boot + MongoDB Atlas, designed API-first for a workforce dashboard frontend.

## Day 1 Scope Completed

- Spring Boot monolithic setup (Maven)
- MongoDB Atlas configuration placeholders
- Layered architecture (`controller -> service -> repository`)
- DTO + Mapper pattern
- Global exception handling
- Jakarta Validation integration
- Lombok integration
- Security package placeholder for Day 2+
- Initial MongoDB entities and repositories

## Project Structure

```text
com.worksphere
├── config
├── controller
├── service
├── repository
├── entity
├── dto
├── security
├── exception
├── mapper
├── util
└── WorksphereApplication.java
```

## Config Required Before Run

Update MongoDB Atlas credentials via env vars:

- `MONGODB_URI`
- `MONGODB_DATABASE` (default is `worksphere_db`)

Example URI format:

```text
mongodb+srv://<username>:<password>@<cluster-url>/worksphere_db?retryWrites=true&w=majority
```

## Run Locally

### Prerequisites

- Java 17+
- Maven 3.9+
- MongoDB Atlas cluster + database user

### Commands

```bash
mvn clean install
mvn spring-boot:run
```

Application runs on: `http://localhost:8080`

## Test Endpoints

- `GET /api/test/ping`
- `GET /api/test/db-status`
- `POST /api/users`
- `GET /api/users`
- `POST /api/requests`
- `GET /api/requests`

Sample payload for `POST /api/users`:

```json
{
  "fullName": "Aarav Sharma",
  "email": "aarav.sharma@worksphere.com",
  "employeeCode": "WS-1001",
  "departmentId": "dept-ops"
}
```

Sample payload for `POST /api/requests`:

```json
{
  "title": "Shift Change Request",
  "description": "Need shift swap for Friday night",
  "requesterId": "<user-id>",
  "assigneeId": "<manager-id>",
  "priority": "MEDIUM"
}
```

## Day 2 Suggested Continuation

- Add Spring Security + JWT authentication module
- Add role-based authorization guards
- Expand user and request workflows (status transitions, ownership checks)
- Add department, assignment, notification, and comment APIs
- Add pagination, filtering, and standardized API response wrapper
- Add unit tests and integration tests (MongoDB Testcontainers)
