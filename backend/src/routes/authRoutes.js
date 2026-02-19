// Authentication-related HTTP routes.
// This file only defines route paths and delegates logic to the controller.

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// POST /register - Create a new user account.
router.post('/register', authController.register);

// POST /login - Authenticate user and return a JWT.
router.post('/login', authController.login);

module.exports = router;

