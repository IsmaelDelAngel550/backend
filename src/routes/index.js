/**
 * Índice de rutas.
 * Registra todas las rutas de la API.
 */

const { Router } = require('express');
const authRoutes = require('./auth.routes');
const studentRoutes = require('./student.routes');
const postRoutes = require('./post.routes');
const reportRoutes = require('./report.routes');
const replyRoutes = require('./reply.routes');
const marketProductRoutes = require('./market_product.routes');
const busRoutes = require('./bus.routes');
const chatRoutes = require('./chat.routes');
const moderatorRoutes = require('./moderator.routes');
const communityRoutes = require('./community.routes');

const router = Router();

router.use('/auth', authRoutes);
router.use('/students', studentRoutes);
router.use('/posts', postRoutes);
router.use('/reports', reportRoutes);
router.use('/posts/:postId/replies', replyRoutes);
router.use('/market', marketProductRoutes);
router.use('/bus', busRoutes);
router.use('/chat', chatRoutes);
router.use('/moderator', moderatorRoutes);
router.use('/communities', communityRoutes);

module.exports = router;


