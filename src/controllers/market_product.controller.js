/**
 * Controlador de Productos del Marketplace.
 * Maneja las peticiones HTTP para operaciones CRUD de productos.
 */

const MarketProductService = require('../services/market_product.service');
const { getMarketImageUrl } = require('../shared/providers/storage.provider');

const MarketProductController = {
  /**
   * POST /api/market
   * Crea un nuevo producto (con imagen opcional).
   */
  async create(req, res, next) {
    try {
      const studentId = req.user.id;
      const { title, description, price, location, schedule, category } = req.body;

      let imageUrl = null;
      if (req.file) {
        imageUrl = getMarketImageUrl(req.file.filename);
      }

      const product = await MarketProductService.createProduct(studentId, {
        title,
        description,
        price,
        location,
        schedule,
        category,
        imageUrl,
      });

      return res.status(201).json({
        success: true,
        message: 'Producto publicado exitosamente.',
        data: product,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/market
   * Lista todos los productos del marketplace.
   */
  async getAll(req, res, next) {
    try {
      const { category, search } = req.query;
      const limit = parseInt(req.query.limit, 10) || 50;
      const offset = parseInt(req.query.offset, 10) || 0;

      const products = await MarketProductService.getAllProducts(
        category || null,
        search || null,
        limit,
        offset,
      );

      return res.status(200).json({
        success: true,
        message: 'Productos obtenidos exitosamente.',
        data: products,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/market/:id
   * Obtiene un producto por ID.
   */
  async getById(req, res, next) {
    try {
      const product = await MarketProductService.getProductById(
        parseInt(req.params.id, 10),
      );
      return res.status(200).json({ success: true, data: product });
    } catch (error) {
      next(error);
    }
  },

  /**
   * DELETE /api/market/:id
   * Elimina un producto (solo el dueño).
   */
  async delete(req, res, next) {
    try {
      const productId = parseInt(req.params.id, 10);
      const studentId = req.user.id;

      await MarketProductService.deleteProduct(productId, studentId);

      return res.status(200).json({
        success: true,
        message: 'Producto eliminado exitosamente.',
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PUT /api/market/:id
   * Actualiza un producto (solo el dueño).
   */
  async update(req, res, next) {
    try {
      const studentId = req.user.id;
      const productId = parseInt(req.params.id, 10);
      const { title, description, price, location, schedule, category } = req.body;

      let imageUrl;
      if (req.file) {
        imageUrl = getMarketImageUrl(req.file.filename);
      }

      const product = await MarketProductService.updateProduct(productId, studentId, {
        title,
        description,
        price,
        location,
        schedule,
        category,
        imageUrl,
      });

      return res.status(200).json({
        success: true,
        message: 'Producto actualizado exitosamente.',
        data: product,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = MarketProductController;
