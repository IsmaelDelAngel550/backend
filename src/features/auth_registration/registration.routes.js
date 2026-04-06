/**
 * Registration Routes.
 * POST /api/auth/register  – multipart/form-data
 */

const { Router } = require('express');
const { uploadRegistrationFiles } = require('../../shared/providers/storage.provider');
const { registerValidation } = require('../../middlewares/validators');
const RegistrationController = require('./registration.controller');

const router = Router();

router.post(
  '/register',
  uploadRegistrationFiles,  // 1. multer parses files
  registerValidation,       // 2. validate text fields
  RegistrationController.register, // 3. handle business logic
);

// Check registration status by email (public, no auth required)
router.get('/status', RegistrationController.checkStatus);

module.exports = router;
