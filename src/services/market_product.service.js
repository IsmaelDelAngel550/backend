/**
 * Servicio de Productos del Marketplace.
 * Lógica de negocio para operaciones CRUD de productos.
 */

const MarketProductModel = require('../models/market_product.model');

const MarketProductService = {
  /**
   * Crea un nuevo producto.
   */
  async createProduct(studentId, { title, description, price, location, schedule, category, imageUrl }) {
    if (!title || title.trim().length === 0) {
      const error = new Error('El título es obligatorio.');
      error.statusCode = 400;
      throw error;
    }
    if (price === undefined || price === null || isNaN(price) || Number(price) < 0) {
      const error = new Error('El precio debe ser un número válido mayor o igual a 0.');
      error.statusCode = 400;
      throw error;
    }
    if (!category || category.trim().length === 0) {
      const error = new Error('La categoría es obligatoria.');
      error.statusCode = 400;
      throw error;
    }

    return MarketProductModel.create({
      studentId,
      title: title.trim(),
      description: description ? description.trim() : null,
      price: Number(price),
      location: location ? location.trim() : null,
      schedule: schedule ? schedule.trim() : null,
      category: category.trim(),
      imageUrl,
    });
  },

  /**
   * Obtiene todos los productos con filtro opcional por categoría y búsqueda.
   */
  async getAllProducts(category, search, limit, offset) {
    return MarketProductModel.findAll(category, search, limit, offset);
  },

  /**
   * Obtiene un producto por ID.
   */
  async getProductById(id) {
    const product = await MarketProductModel.findById(id);
    if (!product) {
      const error = new Error('Producto no encontrado.');
      error.statusCode = 404;
      throw error;
    }
    return product;
  },

  /**
   * Actualiza un producto (solo el dueño puede editarlo).
   */
  async updateProduct(id, studentId, { title, description, price, location, schedule, category, imageUrl }) {
    const product = await MarketProductModel.findById(id);
    if (!product) {
      const error = new Error('Producto no encontrado.');
      error.statusCode = 404;
      throw error;
    }
    if (product.student_id !== studentId) {
      const error = new Error('No tienes permiso para editar este producto.');
      error.statusCode = 403;
      throw error;
    }

    if (!title || title.trim().length === 0) {
      const error = new Error('El título es obligatorio.');
      error.statusCode = 400;
      throw error;
    }
    if (price === undefined || price === null || isNaN(price) || Number(price) < 0) {
      const error = new Error('El precio debe ser un número válido mayor o igual a 0.');
      error.statusCode = 400;
      throw error;
    }
    if (!category || category.trim().length === 0) {
      const error = new Error('La categoría es obligatoria.');
      error.statusCode = 400;
      throw error;
    }

    return MarketProductModel.update(id, {
      title: title.trim(),
      description: description ? description.trim() : null,
      price: Number(price),
      location: location ? location.trim() : null,
      schedule: schedule ? schedule.trim() : null,
      category: category.trim(),
      imageUrl,
    });
  },

  /**
   * Elimina un producto (solo el dueño puede eliminarlo).
   */
  async deleteProduct(id, studentId) {
    const product = await MarketProductModel.findById(id);
    if (!product) {
      const error = new Error('Producto no encontrado.');
      error.statusCode = 404;
      throw error;
    }
    if (product.student_id !== studentId) {
      const error = new Error('No tienes permiso para eliminar este producto.');
      error.statusCode = 403;
      throw error;
    }
    return MarketProductModel.delete(id);
  },
};

module.exports = MarketProductService;
