/**
 * Registration Routes.
 * POST /api/auth/register  – multipart/form-data
 */

const { Router } = require('express');
const { uploadVoucher } = require('../../shared/providers/storage.provider');
const { registerValidation } = require('../../middlewares/validators');
const RegistrationController = require('./registration.controller');

const router = Router();

router.post(
  '/register',
  uploadVoucher,            // 1. multer parses the file
  registerValidation,       // 2. validate text fields
  RegistrationController.register, // 3. handle business logic
);

module.exports = router;
