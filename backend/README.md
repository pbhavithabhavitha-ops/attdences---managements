# AttendEase SaaS Backend

A scalable, multi-tenant Attendance Management API built with Node.js, Express, and MongoDB.

## Features

- **Multi-tenant Architecture:** Strong data isolation for different organizations.
- **Role-Based Access Control (RBAC):** `SUPER_ADMIN`, `ADMIN`, `MANAGER`, `TEACHER`, `EMPLOYEE`, `STUDENT`.
- **Security:** Helmet, CORS, Rate Limiting, JWT Authentication with refresh tokens, Bcrypt password hashing.
- **Scalable Design:** Compound indexes in MongoDB, aggregation pipelines for dashboards/reports, structured logging, modular architecture.
- **Robust Validation:** Request validation using Joi schemas.

## Prerequisites

- Node.js (v18+)
- MongoDB (Local or Atlas)

## Setup and Installation

1. **Clone/Navigate to Backend Directory:**
   ```bash
   cd backend
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Environment Configuration:**
   Copy `.env.example` to `.env` and update values if needed.
   ```bash
   cp .env.example .env
   ```

4. **Start the Server:**
   ```bash
   # Development mode with nodemon
   npm run dev

   # Production mode
   npm start
   ```

## Frontend Integration

The backend is fully designed to plug into the AttendEase frontend mockup. 

1. Ensure the backend is running on `http://localhost:5000`.
2. Ensure your frontend makes API calls pointing to `/api/v1/...`.
3. In your frontend AJAX/Fetch requests, always include the Authorization header:
   ```javascript
   headers: {
     'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
   }
   ```
4. The dashboard page should hit `/api/v1/dashboard` to get all aggregated metrics in a single network request.

## API Documentation

(To be added) Swagger documentation will be available at `/api/docs` once fully annotated.

## Project Structure

```
src/
├── config/         # DB, Redis, Swagger config
├── controllers/    # Request handlers
├── middleware/     # Custom express middlewares (Auth, Error, Validation, Tenants)
├── models/         # Mongoose schemas
├── routes/         # Express router configurations
├── services/       # Core business logic (DB queries, etc.)
├── utils/          # Helpers (Token generation, Errors, Logging)
├── validators/     # Joi validation schemas
├── app.js          # Express app configuration
└── server.js       # Entry point
```

## Testing

```bash
npm test
```
