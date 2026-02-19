// Controllers contain the core business logic for authentication.
// Routes should remain thin and simply forward requests here.

require('dotenv').config();

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { findByUsername, createUser } = require('../models/userStore');
const {
  validateRegistrationPayload,
  validateLoginPayload,
} = require('../utils/validators');

// Read the JWT secret from environment variables once at startup.
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  // Fail fast if the secret is not configured to avoid issuing insecure tokens.
  console.warn(
    'WARNING: JWT_SECRET is not set. Set it in .env for proper security.'
  );
}

/**
 * Handle user registration.
 * - Validates input
 * - Prevents duplicate usernames
 * - Hashes password using bcrypt
 * - Stores user in an in-memory array
 */
async function register(req, res) {
  try {
    const errors = validateRegistrationPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const { username, email, password } = req.body;
    const normalizedUsername = username.trim();

    // Check for existing user with the same username (case sensitive for simplicity).
    const existingUser = findByUsername(normalizedUsername);
    if (existingUser) {
      return res
        .status(409)
        .json({ error: 'Username is already taken. Please choose another.' });
    }

    // Hash the password using bcrypt with a reasonable cost factor.
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password.trim(), saltRounds);

    // Store new user in the in-memory "database".
    const createdUser = createUser({
      username: normalizedUsername,
      email: email.trim(),
      passwordHash,
    });

    // Do not expose password hashes back to the client.
    return res.status(201).json({
      message: 'User registered successfully.',
      user: {
        id: createdUser.id,
        username: createdUser.username,
        email: createdUser.email,
      },
    });
  } catch (err) {
    console.error('Error in register controller:', err);
    return res
      .status(500)
      .json({ error: 'An unexpected error occurred during registration.' });
  }
}

/**
 * Handle user login.
 * - Validates input
 * - Verifies username and password
 * - Returns a signed JWT token on success
 */
async function login(req, res) {
  try {
    const errors = validateLoginPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    const { username, password } = req.body;
    const normalizedUsername = username.trim();

    // Find existing user.
    const user = findByUsername(normalizedUsername);
    if (!user) {
      // Do not reveal whether the username exists to avoid user enumeration.
      return res
        .status(401)
        .json({ error: 'Invalid username or password.' });
    }

    // Compare supplied password with stored bcrypt hash.
    const passwordMatches = await bcrypt.compare(password.trim(), user.passwordHash);
    if (!passwordMatches) {
      return res
        .status(401)
        .json({ error: 'Invalid username or password.' });
    }

    // Sign a JWT token that encodes minimal user information.
    const tokenPayload = {
      sub: user.id,
      username: user.username,
    };

    if (!JWT_SECRET) {
      console.error('JWT_SECRET is not configured. Refusing to issue token.');
      return res.status(500).json({
        error: 'Authentication service is misconfigured. Please contact support.',
      });
    }

    // Set a reasonable expiration time (e.g., 1 hour).
    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '1h' });

    return res.status(200).json({
      message: 'Login successful.',
      token,
    });
  } catch (err) {
    console.error('Error in login controller:', err);
    return res
      .status(500)
      .json({ error: 'An unexpected error occurred during login.' });
  }
}

module.exports = {
  register,
  login,
};

