/**
 * Rutas de autenticación.
 * - El registro se delega a features/auth_registration.
 * - El login se mantiene aquí.
 */

const { Router } = require('express');
const AuthController = require('../controllers/auth.controller');
const { loginValidation } = require('../middlewares/validators');
const registrationRoutes = require('../features/auth_registration/registration.routes');

const router = Router();

// ── Registration (delegated to feature module) ──────────────────────
router.use('/', registrationRoutes);

// ── Login ───────────────────────────────────────────────────────────
router.post('/login', loginValidation, AuthController.login);

module.exports = router;
