## Full-Stack JWT Authentication Example

This project is a minimal full-stack example of a **secure authentication system** using:

- **Backend**: Node.js, Express.js, JWT, bcrypt, dotenv
- **Frontend**: HTML, CSS, Vanilla JavaScript (no frameworks)

### Project Structure

- `backend/`
  - `package.json` – backend dependencies and scripts
  - `.env.example` – example environment variables
  - `src/app.js` – Express app entry point
  - `src/routes/authRoutes.js` – auth routes (`/register`, `/login`)
  - `src/controllers/authController.js` – business logic for auth
  - `src/models/userStore.js` – in-memory user storage
  - `src/utils/validators.js` – input validation helpers
- `frontend/`
  - `index.html` – UI for login and registration
  - `styles.css` – modern minimal styling
  - `app.js` – frontend logic using `fetch()`

### Prerequisites

- Node.js (LTS or later)
- npm (comes with Node.js)

### Backend Setup & Run

1. Open a terminal in the project root:

   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the `backend` folder, using `.env.example` as a template:

   ```bash
   JWT_SECRET=your-very-strong-secret-key
   PORT=5000
   ```

4. Start the backend server in development mode:

   ```bash
   npm run dev
   ```

   The API will be available at `http://localhost:5000`.

### Frontend Setup & Run

Because the frontend uses `fetch()` to call the backend, it must be served over HTTP (not opened as a `file://` URL).

You can use any simple static HTTP server. Examples:

#### Option 1: Use `npx serve`

From the project root:

```bash
npx serve frontend
```

This will print a URL (for example `http://localhost:3000`) where the frontend is served.

#### Option 2: Use any simple HTTP server

Examples:

- Use a VS Code / Cursor Live Server extension and serve the `frontend` folder.
- Use Python (if installed):

  ```bash
  cd frontend
  python -m http.server 3000
  ```

### Usage Flow

1. **Register**
   - Open the frontend in your browser.
   - Go to the **Register** form.
   - Enter a username, email, and password.
   - On success, the backend will create a new user in an **in-memory array**.

2. **Login**
   - Go to the **Login** form.
   - Enter your username and password.
   - On success, the frontend will display the **JWT token** returned by the backend.

3. **Notes**
   - Users are stored only in memory, so restarting the backend clears all users.
   - Passwords are **hashed with bcrypt** before storage.
   - JWTs are signed with `JWT_SECRET` and have a limited lifetime.

### Security & Validation

- All input fields are validated for emptiness and basic format.
- Duplicate usernames are rejected.
- Passwords are hashed using `bcrypt`.
- JWT secret is loaded from environment variables via `.env`.
- Routes use `async/await` with `try/catch` blocks and proper HTTP status codes.

