## Project AI Documentation

**Project root**: `cursor`  
**Primary module**: `backend` – JWT-based authentication API using Node.js and Express.

---

### 1. High-level overview

- **Goal**: Provide a minimal but reasonably secure authentication backend that issues JWTs for registered users.
- **Tech stack**:
  - **Runtime**: Node.js
  - **Web framework**: Express
  - **Auth**: JSON Web Tokens (`jsonwebtoken`)
  - **Password hashing**: `bcryptjs`
  - **Env management**: `dotenv`
  - **Dev tooling**: `nodemon`
- **Data storage**: In-memory user store (no external database) for demo / coursework purposes.

---

### 2. Backend structure (`backend` folder)

**Key files and folders**

- `package.json`  
  - Defines the backend package, dependencies, and scripts.
  - **Scripts**:
    - `npm start` → `node src/app.js`
    - `npm run dev` → `nodemon src/app.js` (auto-restart during development)

- `.env`  
  - Environment configuration for the backend.
  - Important variables:
    - `JWT_SECRET` – secret key used to sign JWTs (must be strong and kept private).
    - `PORT` – HTTP port the backend listens on (default 5000 if not set).

- `src/app.js`  
  - Entry point that wires up:
    - `dotenv` to load environment variables.
    - `express` app instance.
    - `cors` middleware.
    - JSON body parsing via `express.json()`.
    - Health-check route: `GET /health` → `{ status: 'ok' }`.
    - Auth routes, mounted from `src/routes/authRoutes.js`.
    - Global error handler for uncaught errors.
  - Starts the HTTP server on `process.env.PORT || 5000`.

- `src/routes/authRoutes.js`  
  - Defines HTTP routes for authentication:
    - `POST /register` → `authController.register`
    - `POST /login` → `authController.login`
  - Keeps routing thin; all business logic is in the controller.

- `src/controllers/authController.js`  
  - Contains the main authentication logic.
  - **Environment loading**:
    - Calls `require('dotenv').config();` so `JWT_SECRET` and other vars are available.
    - Reads `JWT_SECRET` once and warns if it is not set.
  - **`register(req, res)`**:
    - Validates payload via `validateRegistrationPayload`.
    - Normalizes and checks username uniqueness via `userStore.findByUsername`.
    - Hashes password with `bcrypt.hash` (10 salt rounds).
    - Creates user via `userStore.createUser`.
    - Responds with `201` and user info (without password hash).
  - **`login(req, res)`**:
    - Validates payload via `validateLoginPayload`.
    - Finds user by username; returns generic 401 on failure (no user enumeration).
    - Verifies password via `bcrypt.compare`.
    - Builds minimal JWT payload `{ sub, username }`.
    - If `JWT_SECRET` is missing, logs an error and returns a clear `500` misconfiguration response.
    - Otherwise signs a JWT with `expiresIn: '1h'` and returns it with a success message.

- `src/models/userStore.js`  
  - Simple in-memory user "database".
  - Uses an array `users` to store:
    - `id` (auto-incremented)
    - `username`
    - `email`
    - `passwordHash`
  - Exposes:
    - `findByUsername(username)` → user or `null`.
    - `createUser({ username, email, passwordHash })` → newly created user object.
  - Persistence lasts only for the life of the Node process (restarts clear all users).

- `src/utils/validators.js`  
  - Shared validation utilities for auth flows.
  - `validateRegistrationPayload(payload)`:
    - Validates `username`, `email`, `password`.
    - Checks minimum lengths and email format with a simple regex.
    - Returns an array of error messages (empty array means valid).
  - `validateLoginPayload(payload)`:
    - Ensures `username` and `password` are present and non-empty strings.
    - Returns an array of error messages.

- `backend/DEBUG_REPORT.md`  
  - Summarizes debugging and robustness improvements applied to the backend, especially around env loading and JWT secret handling.

---

### 3. Environment configuration

- **File**: `backend/.env`
- **Required values**:
  - `JWT_SECRET` – must be a long, random string.  
    - Example (do not use in production): `JWT_SECRET=my-dev-secret-123`
  - `PORT` – optional; if omitted, defaults to `5000`.
- **Security notes**:
  - `.env` should **not** be committed to public version control.
  - Changing `JWT_SECRET` will invalidate all previously issued tokens.

---

### 4. How to run the project

From the project root (`cursor`):

1. Navigate into the backend:
   - `cd backend`
2. Install dependencies:
   - `npm install`
3. Create or update `.env` with at least:
   - `JWT_SECRET=<your strong secret>`
   - `PORT=5000` (or another free port)
4. Start the server:
   - Development: `npm run dev`
   - Production-style: `npm start`
5. Verify:
   - `GET http://localhost:<PORT>/health` → `{ "status": "ok" }`.

---

### 5. API endpoints

Base URL: `http://localhost:<PORT>` (default `http://localhost:5000`)

- **Health check**
  - **Method**: `GET`
  - **Path**: `/health`
  - **Response**: `{ "status": "ok" }`

- **Register**
  - **Method**: `POST`
  - **Path**: `/register`
  - **Request body (JSON)**:
    - `username`: string, required, min length 3.
    - `email`: string, required, basic email format.
    - `password`: string, required, min length 6.
  - **Success (201)**:
    - `{ "message": "User registered successfully.", "user": { "id", "username", "email" } }`
  - **Validation errors (400)**:
    - `{ "errors": [ "..." ] }`
  - **Conflict (409)** if username already exists:
    - `{ "error": "Username is already taken. Please choose another." }`

- **Login**
  - **Method**: `POST`
  - **Path**: `/login`
  - **Request body (JSON)**:
    - `username`: string, required.
    - `password`: string, required.
  - **Success (200)**:
    - `{ "message": "Login successful.", "token": "<jwt token>" }`
  - **Validation errors (400)**:
    - `{ "errors": [ "..." ] }`
  - **Authentication failure (401)**:
    - `{ "error": "Invalid username or password." }`
  - **Misconfiguration (500)** when `JWT_SECRET` is missing:
    - `{ "error": "Authentication service is misconfigured. Please contact support." }`

---

### 6. Typical usage flow

1. **Register a user**
   - Call `POST /register` with `username`, `email`, and `password`.
   - Store the returned `username` (and possibly `id`) on the client.
2. **Log in**
   - Call `POST /login` with the same `username` and `password`.
   - On success, store the `token` in a secure client-side location (e.g., HTTP-only cookie or secure storage depending on your frontend).
3. **Use token with other APIs (future extension)**
   - For protected endpoints, send the token as `Authorization: Bearer <token>`.
   - Middleware (not yet implemented in this project) would verify the token and attach user info to `req.user`.

---

### 7. Extension ideas

If you want to extend this project:

- Add a persistent database (e.g. PostgreSQL, MongoDB) instead of the in-memory `userStore`.
- Implement an authentication middleware that verifies JWTs and protects additional routes.
- Add refresh tokens and token revocation logic.
- Introduce role-based access control (RBAC) with roles/permissions.
- Add integration tests for `/register` and `/login` using a testing framework like Jest or Mocha.

