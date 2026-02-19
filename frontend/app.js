// Frontend logic for interacting with the authentication API.
// Uses the Fetch API with async/await and proper error handling.

// Base URL of the backend API. Adjust the port if you change it in the backend.
const API_BASE_URL = 'http://localhost:5000';

// Cache DOM elements for reuse.
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const loginSection = document.getElementById('login-section');
const registerSection = document.getElementById('register-section');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

const messageBox = document.getElementById('message-box');
const tokenSection = document.getElementById('token-section');
const tokenOutput = document.getElementById('token-output');

/**
 * Show a user-facing message in the UI.
 * @param {'success' | 'error' | 'info'} type
 * @param {string | string[]} content
 */
function showMessage(type, content) {
  messageBox.classList.remove('hidden', 'success', 'error', 'info');
  messageBox.classList.add(type);

  // Allow passing in either plain text or an array of error strings.
  if (Array.isArray(content)) {
    const listItems = content.map((msg) => `<li>${msg}</li>`).join('');
    messageBox.innerHTML = `<strong>${type === 'error' ? 'Please fix the following:' : 'Success'} </strong><ul>${listItems}</ul>`;
  } else {
    messageBox.innerHTML = content;
  }
}

/**
 * Clear any existing messages from the UI.
 */
function clearMessage() {
  messageBox.classList.add('hidden');
  messageBox.classList.remove('success', 'error');
  messageBox.innerHTML = '';
}

/**
 * Display the JWT token after a successful login.
 * @param {string} token
 */
function showToken(token) {
  tokenSection.classList.remove('hidden');
  tokenOutput.textContent = token;
}

/**
 * Hide the token display section.
 */
function hideToken() {
  tokenSection.classList.add('hidden');
  tokenOutput.textContent = '';
}

/**
 * Switch active tab and visible form section.
 * @param {'login' | 'register'} target
 */
function switchTab(target) {
  clearMessage();
  hideToken();

  if (target === 'login') {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    loginSection.classList.add('active');
    registerSection.classList.remove('active');
  } else {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    registerSection.classList.add('active');
    loginSection.classList.remove('active');
  }
}

// Wire up tab click handlers.
tabLogin.addEventListener('click', () => switchTab('login'));
tabRegister.addEventListener('click', () => switchTab('register'));

/**
 * Perform a JSON POST request to the backend, handling errors centrally.
 * @param {string} path
 * @param {object} body
 */
async function postJson(path, body) {
  const url = `${API_BASE_URL}${path}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    // Attempt to parse JSON response. If parsing fails, throw a generic error.
    let data;
    try {
      data = await response.json();
    } catch (parseError) {
      throw new Error('Server returned an invalid response.');
    }

    if (!response.ok) {
      // Normalize error shape: backend might send { error } or { errors: [] }.
      if (data && Array.isArray(data.errors)) {
        throw data.errors;
      }
      if (data && typeof data.error === 'string') {
        throw [data.error];
      }
      throw ['An unknown error occurred. Please try again.'];
    }

    return data;
  } catch (error) {
    // When we rethrow arrays above, they come through here unchanged.
    if (Array.isArray(error)) {
      throw error;
    }
    // For network or unexpected errors, show a generic message with details.
    throw [`Request failed: ${error.message || 'Unknown error'}`];
  }
}

// Handle registration form submission.
registerForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessage();
  hideToken();

  const username = document.getElementById('register-username').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value.trim();

  // Basic client-side validation before calling the API.
  const errors = [];
  if (!username) errors.push('Username is required.');
  if (!email) errors.push('Email is required.');
  if (!password) errors.push('Password is required.');

  if (errors.length > 0) {
    showMessage('error', errors);
    return;
  }

  try {
    const result = await postJson('/register', {
      username,
      email,
      password,
    });

    showMessage('success', result.message || 'Registration successful.');
    // Optionally, switch to login tab after successful registration.
    switchTab('login');
  } catch (err) {
    // err is expected to be an array of error messages.
    showMessage('error', err);
  }
});

// Handle login form submission.
loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearMessage();
  hideToken();

  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value.trim();

  // Basic client-side validation before calling the API.
  const errors = [];
  if (!username) errors.push('Username is required.');
  if (!password) errors.push('Password is required.');

  if (errors.length > 0) {
    showMessage('error', errors);
    return;
  }

  try {
    const result = await postJson('/login', {
      username,
      password,
    });

    showMessage('success', result.message || 'Login successful.');
    if (result.token) {
      showToken(result.token);
    }
  } catch (err) {
    // err is expected to be an array of error messages.
    showMessage('error', err);
  }
});

