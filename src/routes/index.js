/**
 * Índice de rutas.
 * Registra todas las rutas de la API.
 */

const { Router } = require('express');
const authRoutes = require('./auth.routes');
const studentRoutes = require('./student.routes');
const postRoutes = require('./post.routes');

const router = Router();

router.use('/auth', authRoutes);
router.use('/students', studentRoutes);
router.use('/posts', postRoutes);

module.exports = router;
