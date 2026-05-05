const checkPenalty = require('../middlewares/penalty.middleware');
/**
 * Rutas de Productos del Marketplace.
 * Todas las rutas requieren autenticación JWT.
 */

const { Router } = require('express');
const MarketProductController = require('../controllers/market_product.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { uploadMarketImage } = require('../shared/providers/storage.provider');

const router = Router();

// Todas las rutas de market requieren autenticación
router.use(authMiddleware);

// GET  /api/market        – listar productos
router.get('/', MarketProductController.getAll);

// POST /api/market        – crear producto (multipart con imagen opcional)
router.post('/', checkPenalty, uploadMarketImage, MarketProductController.create);

// GET  /api/market/:id    – obtener producto por ID
router.get('/:id', MarketProductController.getById);

// DELETE /api/market/:id  – eliminar producto
router.delete('/:id', MarketProductController.delete);

// PUT /api/market/:id     – actualizar producto
router.put('/:id', uploadMarketImage, MarketProductController.update);

module.exports = router;
