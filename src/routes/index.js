/**
 * Índice de rutas.
 * Registra todas las rutas de la API.
 */

const { Router } = require('express');
const authRoutes = require('./auth.routes');
const studentRoutes = require('./student.routes');

const router = Router();

router.use('/auth', authRoutes);
router.use('/students', studentRoutes);

module.exports = router;
