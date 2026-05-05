/**
 * Rutas de Solicitudes de Moderador.
 */

const { Router } = require('express');
const ModeratorController = require('../controllers/moderator.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const checkPenalty = require('../middlewares/penalty.middleware');

const router = Router();

router.use(authMiddleware);

// POST /api/moderator/apply — enviar solicitud
router.post('/apply', checkPenalty, ModeratorController.apply);

// GET /api/moderator/applications — listar solicitudes
router.get('/applications', ModeratorController.getApplications);

// PATCH /api/moderator/applications/:id/approve — aprobar
router.patch('/applications/:id/approve', ModeratorController.approve);

// PATCH /api/moderator/applications/:id/reject — rechazar
router.patch('/applications/:id/reject', ModeratorController.reject);

module.exports = router;
