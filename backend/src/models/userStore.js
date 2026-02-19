// Very simple in-memory user "database".
// In a real application, this would be replaced with a persistent database.

const users = [];

/**
 * Find a user by username.
 * @param {string} username
 * @returns {object|null}
 */
function findByUsername(username) {
  return users.find((user) => user.username === username) || null;
}

/**
 * Create and store a new user in memory.
 * @param {{ username: string, email: string, passwordHash: string }} userData
 * @returns {object} The newly created user (excluding password hash in a real app).
 */
function createUser(userData) {
  const user = {
    id: users.length + 1,
    username: userData.username,
    email: userData.email,
    passwordHash: userData.passwordHash,
  };

  users.push(user);
  return user;
}

module.exports = {
  findByUsername,
  createUser,
};

