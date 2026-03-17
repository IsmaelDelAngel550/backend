/**
 * Índice de rutas.
 * Registra todas las rutas de la API.
 */

const { Router } = require('express');
const authRoutes = require('./auth.routes');
const studentRoutes = require('./student.routes');
const postRoutes = require('./post.routes');
const replyRoutes = require('./reply.routes');

const router = Router();

router.use('/auth', authRoutes);
router.use('/students', studentRoutes);
router.use('/posts', postRoutes);
router.use('/posts/:postId/replies', replyRoutes);

module.exports = router;

