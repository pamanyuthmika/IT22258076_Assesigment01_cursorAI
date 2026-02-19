// Centralized input validation helpers for authentication.

/**
 * Very basic email format validation using a simple regex.
 * This is not perfect but is sufficient for demonstration purposes.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate registration input and return an array of error messages (if any).
 * @param {object} payload
 * @returns {string[]} errors
 */
function validateRegistrationPayload(payload) {
  const errors = [];
  const { username, email, password } = payload || {};

  if (!username || typeof username !== 'string' || username.trim() === '') {
    errors.push('Username is required.');
  } else if (username.trim().length < 3) {
    errors.push('Username must be at least 3 characters long.');
  }

  if (!email || typeof email !== 'string' || email.trim() === '') {
    errors.push('Email is required.');
  } else if (!isValidEmail(email.trim())) {
    errors.push('Email format is invalid.');
  }

  if (!password || typeof password !== 'string' || password.trim() === '') {
    errors.push('Password is required.');
  } else if (password.trim().length < 6) {
    errors.push('Password must be at least 6 characters long.');
  }

  return errors;
}

/**
 * Validate login input and return an array of error messages (if any).
 * @param {object} payload
 * @returns {string[]} errors
 */
function validateLoginPayload(payload) {
  const errors = [];
  const { username, password } = payload || {};

  if (!username || typeof username !== 'string' || username.trim() === '') {
    errors.push('Username is required.');
  }

  if (!password || typeof password !== 'string' || password.trim() === '') {
    errors.push('Password is required.');
  }

  return errors;
}

module.exports = {
  validateRegistrationPayload,
  validateLoginPayload,
};

