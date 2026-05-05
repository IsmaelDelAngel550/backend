/**
 * Rutas de Bus Locations (Transporte Colaborativo).
 */

const { Router } = require('express');
const BusController = require('../controllers/bus.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const checkPenalty = require('../middlewares/penalty.middleware');

const router = Router();

router.use(authMiddleware);

// POST /api/bus/report  — reportar llegada de bus
router.post('/report', checkPenalty, BusController.report);

// DELETE /api/bus/report — cancelar reporte propio
router.delete('/report', BusController.cancel);

// GET /api/bus/active — reportes activos (<10 min)
router.get('/active', BusController.getActive);

module.exports = router;
