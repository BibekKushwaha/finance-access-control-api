# Zorvyn Finance API

This project is my submission for the **Finance Data Processing and Access Control Backend** assignment.

It is a backend API for a finance dashboard where users interact with financial records based on their role. The project focuses on clean structure, correct business logic, access control, validation, and clear API design.

## How to Review This Project

1. Run `npm install`
2. Create `.env` from `.env.example`
3. Create `zorvyn_finance` and `zorvyn_finance_test`
4. Run `npm run migrate && npm run seed`
5. Start the server with `npm run dev`
6. Run tests with `npm test`

Use the seeded accounts to check role-based access:

- Admin: full access
- Analyst: records + analytics access
- Viewer: summary-only access

## Tech Stack

- Node.js
- Express.js
- PostgreSQL
- Knex.js
- JWT Authentication
- Joi Validation
- Jest + Supertest

## Features

- User registration and login
- Role-based access control
- Admin user management
- Financial records CRUD
- Filtering and pagination
- Dashboard summary and analytics APIs
- Validation and structured error handling
- PostgreSQL data persistence
- Automated test coverage

## Roles

| Role | Access |
|------|--------|
| `viewer` | Can view dashboard summary, recent activity, and own profile |
| `analyst` | Can view records and analytics |
| `admin` | Can manage users and fully manage records |

## Core Rules

- Public registration always creates a `viewer`
- Only `admin` can create privileged users
- Inactive users cannot access protected routes
- Deleted financial records are soft-deleted and excluded from analytics

## Project Structure

```text
src/
  modules/
    auth/
    users/
    records/
    dashboard/
  middleware/
  db/
tests/
```

Architecture follows:

- `routes` for endpoint definitions
- `controller` for request/response handling
- `service` for business logic

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create environment file

```bash
cp .env.example .env
```

### 3. Create databases

```bash
createdb zorvyn_finance
createdb zorvyn_finance_test
```

### 4. Run migrations and seed data

```bash
npm run migrate
npm run seed
```

### 5. Start the server

```bash
npm run dev
```

Server URL:

```text
http://localhost:3000
```

Health check:

```bash
curl http://localhost:3000/api/health
```

## Running Tests

```bash
npm test
```

## Demo Credentials

After running the seed command:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@zorvyn.com` | `password123` |
| Analyst | `analyst@zorvyn.com` | `password123` |
| Viewer | `viewer@zorvyn.com` | `password123` |

## Main API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Users

- `POST /api/users`
- `GET /api/users`
- `GET /api/users/:id`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`

### Records

- `POST /api/records`
- `GET /api/records`
- `GET /api/records/:id`
- `PUT /api/records/:id`
- `DELETE /api/records/:id`

Supported filters for `GET /api/records`:

- `type`
- `category`
- `startDate`
- `endDate`
- `page`
- `limit`

### Dashboard

- `GET /api/dashboard/summary`
- `GET /api/dashboard/recent-activity`
- `GET /api/dashboard/category-summary`
- `GET /api/dashboard/trends`
- `GET /api/dashboard/weekly-trends`

## Access Control Summary

| Action | Viewer | Analyst | Admin |
|--------|--------|---------|-------|
| View summary | Yes | Yes | Yes |
| View recent activity | Yes | Yes | Yes |
| View records | No | Yes | Yes |
| View analytics | No | Yes | Yes |
| Create or update records | No | No | Yes |
| Manage users | No | No | Yes |

## Assignment Coverage

### 1. User and Role Management

- Users can register and log in
- Roles are enforced in backend middleware
- Admin can create, update, and deactivate users

### 2. Financial Records Management

- Create, read, update, and delete records
- Filter by type, category, and date range
- Pagination is supported

### 3. Dashboard Summary APIs

- Total income
- Total expenses
- Net balance
- Category summary
- Recent activity
- Monthly trends
- Weekly trends

### 4. Access Control Logic

- Viewer has limited read access
- Analyst can access records and analytics
- Admin has full access

### 5. Validation and Error Handling

- Joi validation is used for request data
- Proper HTTP status codes are returned
- Error responses follow a consistent JSON structure

### 6. Data Persistence

- PostgreSQL is used as the database
- Knex migrations and seeds are included

## Assumptions

- This is an assessment project, not a production-ready system
- Financial records are shared dashboard records, not private per-user ledgers
- Public registration is limited to `viewer` for security and clarity
