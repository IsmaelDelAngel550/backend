const { Router } = require('express');
const ReportController = require('../controllers/report.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { uploadEvidenceImage } = require('../shared/providers/storage.provider');

const router = Router();
router.use(authMiddleware);

// POST /api/reports — crear un reporte
router.post('/', uploadEvidenceImage, ReportController.createReport);

// GET /api/reports — listar reportes (para admin/mod)
router.get('/', ReportController.getReports);

// PUT /api/reports/:reportId/action — penalizar o cancelar
router.put('/:reportId/action', ReportController.handleReportAction);

module.exports = router;
