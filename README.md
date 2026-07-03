# Employee Leave Management System

A full-stack MVP that lets employees apply for and track leave requests, while managers review, approve, or reject them — built to digitize a manual, spreadsheet-based leave process.

## Features

**Employee**
- Secure login (JWT)
- Apply for leave (sick / casual / earned / unpaid)
- View leave history with search and filters (by status, type)
- Edit or cancel pending leave requests
- Dashboard with request counts (total, approved, pending, rejected)

**Manager**
- View all pending leave requests
- Approve or reject with comments
- Search employees, view individual leave history
- Dashboard with company-wide stats

**Cross-cutting**
- Role-based access control (employee vs manager)
- Input validation on all write endpoints
- Centralized error handling
- Security headers (helmet), request logging (morgan), rate-limited login endpoint
- Dark mode toggle (Bootstrap 5.3 native theming, preference saved in localStorage)
- Mobile-responsive collapsible navbar and layout

## Technology Stack

| Layer | Tech |
|---|---|
| Frontend | HTML, CSS, Bootstrap 5, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Auth | JWT + bcrypt |
| Validation | express-validator |
| Logging | morgan |
| Security | helmet, express-rate-limit |

## Folder Structure

```
leave-management-system/
├── backend/
│   ├── config/db.js              # MySQL connection pool
│   ├── controllers/              # Business logic per module
│   ├── middleware/                # auth (JWT verify + role check), validators
│   ├── routes/                    # Route definitions per resource
│   ├── server.js                  # App entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── *.html                     # 9 pages (login, dashboards, leave pages, etc.)
│   ├── css/style.css
│   └── js/                        # api.js (shared fetch helper) + one file per page
├── database/
│   └── schema.sql                 # Table definitions
├── docs/
│   └── swagger.yaml                # OpenAPI spec (served at /api-docs)
├── postman/
│   └── postman_collection.json     # Postman collection for all endpoints
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v18+)
- MySQL (v8+)

### 1. Clone and install
```bash
git clone <your-repo-url>
cd leave-management-system/backend
npm install
```

### 2. Environment variables
Copy `.env.example` to `.env` and fill in your values:
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=leave_management
JWT_SECRET=a_long_random_secret_string
JWT_EXPIRES_IN=1d
```

### 3. Database setup
Run the schema file against your MySQL server:
```bash
mysql -u root -p < ../database/schema.sql
```
(On Windows PowerShell, use `Get-Content ..\database\schema.sql | mysql -u root -p`, or run the file through MySQL Workbench's "Open SQL Script".)

### 4. Run the backend
```bash
npm run dev
```
Server starts at `http://localhost:5000`. You should see `MySQL connected successfully` in the console.

### 5. Run the frontend
Open `frontend/index.html` directly in a browser, or serve it with a tool like VS Code's Live Server extension. No build step required.

## Sample Login Credentials

Register these via `POST /api/auth/register` before first use (see API docs below):

| Role | Email | Password |
|---|---|---|
| Manager | manager@test.com | Password123 |
| Employee | employee@test.com | Password123 |

## API Documentation

Base URL: `http://localhost:5000/api`

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a new employee or manager |
| POST | `/auth/login` | Public | Login, returns JWT token |
| POST | `/auth/logout` | Public | Client-side token cleanup (stateless JWT) |

**POST /auth/login** — Request:
```json
{ "email": "employee@test.com", "password": "Password123" }
```
Response:
```json
{
  "success": true,
  "token": "eyJhbGc...",
  "user": { "id": 1, "name": "Employee One", "email": "employee@test.com", "role": "employee" }
}
```

### Employees
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/employees` | Manager only | List all employees |
| GET | `/employees/:id` | Manager, or self | Get employee by id |
| GET | `/employees/me` | Authenticated | Get own profile |
| GET | `/employees/dashboard` | Employee | Own leave stats + recent activity |

### Leave Management
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/leaves` | Employee | Apply for leave |
| GET | `/leaves` | Employee | List own leaves (supports `?status=&leave_type=`) |
| GET | `/leaves/:id` | Owner, or manager | Get leave detail |
| PUT | `/leaves/:id` | Owner | Edit a pending leave |
| DELETE | `/leaves/:id` | Owner | Cancel a pending leave |
| PUT | `/leaves/:id/approve` | Manager | Approve a pending leave |
| PUT | `/leaves/:id/reject` | Manager | Reject a pending leave (comments required) |

**POST /leaves** — Request:
```json
{ "leave_type": "sick", "start_date": "2026-07-10", "end_date": "2026-07-12", "reason": "Fever" }
```

### Manager Operations
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/manager/pending-leaves` | Manager | All pending requests across the company |
| GET | `/manager/employees` | Manager | Search employees (`?search=`) |
| GET | `/manager/employees/:id/leaves` | Manager | Leave history for one employee |
| GET | `/manager/dashboard` | Manager | Company-wide stats |

### Authentication requirement
All routes except `/auth/register` and `/auth/login` require:
```
Authorization: Bearer <jwt_token>
```

### Status codes used
- `200` OK, `201` Created
- `400` Validation error / bad input
- `401` Missing or invalid token
- `403` Authenticated but not authorized for this action/role
- `404` Resource not found
- `409` Conflict (e.g. duplicate email on register)
- `500` Server error

A Postman collection covering all endpoints is included at `postman/postman_collection.json`. An OpenAPI/Swagger spec is also available at `docs/swagger.yaml`, served interactively at `http://localhost:5000/api-docs` when the backend is running.

## Database Schema

**employees**
| Column | Type | Notes |
|---|---|---|
| id | INT, PK, auto-increment | |
| name | VARCHAR(100) | |
| email | VARCHAR(100) | UNIQUE |
| password | VARCHAR(255) | bcrypt hash |
| department | VARCHAR(100) | |
| role | ENUM('employee','manager') | default: employee |
| manager_id | INT | self-referencing FK to employees.id |
| created_at / updated_at | TIMESTAMP | |

**leaves**
| Column | Type | Notes |
|---|---|---|
| id | INT, PK, auto-increment | |
| employee_id | INT | FK to employees.id |
| leave_type | ENUM('sick','casual','earned','unpaid') | |
| start_date / end_date | DATE | |
| reason | TEXT | |
| status | ENUM('pending','approved','rejected') | default: pending |
| manager_comments | TEXT | required on reject |
| created_at / updated_at | TIMESTAMP | |

Indexed on `(employee_id, status)` since that's the most common query pattern (an employee filtering their own history by status).

## Assumptions

- Manager oversight is company-wide for this MVP (any manager can approve/reject any employee's leave), rather than restricted to their direct reports via `manager_id`, to keep the MVP scope manageable.
- Registration is open (no admin approval step) to simplify testing; in production this would be restricted.
- No leave balance/quota tracking — any number of leave days can be requested (listed as a future enhancement below).

## Known Limitations

- No email notifications on approval/rejection.
- No pagination on list endpoints (acceptable at MVP scale).
- JWT has no refresh-token flow; token simply expires after `JWT_EXPIRES_IN`.
- No automated test suite yet.

## Future Enhancements

- Leave balance calculation per employee per leave type
- Email notifications (approve/reject)
- Pagination and infinite scroll on history/employee lists
- Manager-scoped approvals (only direct reports)
- Audit log of all approval actions
- Docker Compose setup for one-command local start
- CI/CD via GitHub Actions

## Author

Dhruv Mehta
