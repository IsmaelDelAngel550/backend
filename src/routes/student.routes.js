/**
 * Rutas de administración de estudiantes.
 */

const { Router } = require('express');
const StudentController = require('../controllers/student.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const multer = require('multer');
const { uploadRegistrationFiles } = require('../shared/providers/storage.provider');

const router = Router();

// Todas las rutas de estudiantes requieren autenticación
router.use(authMiddleware);

/** GET /api/students/me/profile – perfil del estudiante autenticado */
router.get('/me/profile', StudentController.getMe);

/** PATCH /api/students/me/profile-photo – actualizar foto de perfil */
router.patch('/me/profile-photo', uploadRegistrationFiles, StudentController.updateProfilePhoto);

/** GET /api/students?status=pending */
router.get('/', StudentController.getAll);

/** GET /api/students/:id */
router.get('/:id', StudentController.getById);

/** PATCH /api/students/:id/approve */
router.patch('/:id/approve', StudentController.approve);

/** PATCH /api/students/:id/reject */
router.patch('/:id/reject', StudentController.reject);

module.exports = router;
