## Debug Report - Backend Authentication Service

**Date**: 2026-02-18  
**Scope**: `backend` Node/Express JWT authentication API

### 1. Environment loading for controllers

- **Issue**: `authController.js` relied on `JWT_SECRET` being available in `process.env`, but only `app.js` was calling `require('dotenv').config()`.  
  - This works when the app is started via `src/app.js`, but is fragile if the controller is ever imported or tested in isolation, because `process.env.JWT_SECRET` might not be populated.
- **Fix**: Explicitly load environment variables at the top of `authController.js`:

```js
require('dotenv').config();
```

- **Effect**: Ensures `JWT_SECRET` is available whenever the controller module is loaded, making the code more robust in tests and alternative entry-points.

### 2. Safer handling when `JWT_SECRET` is missing

- **Issue**: `authController.js` logged a warning when `JWT_SECRET` was not set, but the `login` handler still attempted to call `jwt.sign(...)` with an undefined secret.  
  - At runtime this can throw and result in a generic 500 error without a clear cause.
- **Fix**: Added an explicit guard in `login` before signing the JWT:

```js
if (!JWT_SECRET) {
  console.error('JWT_SECRET is not configured. Refusing to issue token.');
  return res.status(500).json({
    error: 'Authentication service is misconfigured. Please contact support.',
  });
}
```

- **Effect**: The API now fails fast with a clear, deterministic 500 response and log message if the JWT secret is misconfigured, instead of throwing deep inside `jsonwebtoken`.

### 3. Quick manual verification steps

To verify the backend after these changes:

1. Ensure `.env` contains a strong `JWT_SECRET` and desired `PORT`:
   - `JWT_SECRET=<your strong secret>`
   - `PORT=5000`
2. From the `backend` directory, start the server:
   - `npm run dev` (or `npm start`)
3. Hit the health check:
   - `GET http://localhost:5000/health` → should return `{ "status": "ok" }`.
4. Test registration:
   - `POST http://localhost:5000/register` with JSON body:
     - `{ "username": "alice", "email": "alice@example.com", "password": "secret123" }`
   - Expect `201` with user info (no password hash).
5. Test login:
   - `POST http://localhost:5000/login` with the registered credentials.
   - Expect `200` with a `token` field when `JWT_SECRET` is set.
   - If `JWT_SECRET` is missing, expect a `500` with an explanatory error message instead of a crash.

