# Anywhere | Global Operations Control Centre

Full-stack starter application:
- React + Vite frontend
- Java 21 + Spring Boot 3
- Spring Security + JWT
- MySQL 8
- Docker Compose

## Run locally

### Prerequisites
Java 21+, Maven 3.9+, Node.js 20+, Docker Desktop.

### 1) Start MySQL
From this folder:
```bash
docker compose up -d
```

### 2) Start backend
```bash
cd backend
mvn spring-boot:run
```
Backend: http://localhost:8080

Demo admin (local development only):
- Email: admin@anywhere.local
- Password: ChangeMe123!

### 3) Start frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

The first backend start creates the demo administrator if no users exist.
Change the demo password and set a unique JWT secret before using real data.

## Included
- Authentication (JWT login)
- Dashboard KPIs and status counts
- Task CRUD, owners, priority, due date and follow-up date
- Trip CRUD and booking/payment statuses
- Team CRUD
- Responsive React interface

## Production hardening required
This is a runnable MVP starter, not a production-audited system. Before client/real-world use:
- Set strong secrets and database credentials through environment variables.
- Disable/remove the demo admin bootstrap.
- Enforce role-based permissions on every endpoint.
- Configure HTTPS, production CORS, backups, monitoring and audit logs.
- Add password reset, email delivery provider and scheduled reminders.
- Add automated tests, validation, pagination and file/document handling.
- Review privacy, retention and access requirements for guest information.

## API
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET/POST/PUT/DELETE /api/tasks`
- `GET/POST/PUT/DELETE /api/trips`
- `GET/POST/PUT/DELETE /api/team`
- `GET /api/dashboard`
