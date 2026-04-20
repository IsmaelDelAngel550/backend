/**
 * Modelo de Producto del Marketplace.
 * Encapsula las operaciones de base de datos para la tabla market_products.
 */

const { query } = require('../config/database');

const MarketProductModel = {
  /**
   * Crea un nuevo producto.
   * @param {Object} data
   * @returns {Promise<Object>}
   */
  async create({ studentId, title, description, price, location, schedule, category, imageUrl }) {
    const sql = `
      INSERT INTO market_products (student_id, title, description, price, location, schedule, category, image_url)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *;
    `;
    const result = await query(sql, [
      studentId, title, description || null, price, location || null,
      schedule || null, category, imageUrl || null,
    ]);
    return result.rows[0];
  },

  /**
   * Obtiene todos los productos con datos del vendedor.
   * @param {string|null} category - Filtrar por categoría.
   * @param {number} limit
   * @param {number} offset
   * @returns {Promise<Array>}
   */
  async findAll(category = null, search = null, limit = 50, offset = 0) {
    let sql = `
      SELECT
        mp.id,
        mp.student_id,
        mp.title,
        mp.description,
        mp.price,
        mp.location,
        mp.schedule,
        mp.category,
        mp.image_url,
        mp.created_at,
        mp.updated_at,
        s.first_name,
        s.last_name,
        s.profile_photo_path
      FROM market_products mp
      JOIN students s ON s.id = mp.student_id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (category) {
      sql += ` AND mp.category = $${paramIndex}`;
      params.push(category);
      paramIndex++;
    }

    
    if (search && search.trim().length > 0) {
      sql += ` AND (mp.title ILIKE $${paramIndex} OR mp.description ILIKE $${paramIndex})`;
      params.push(`%${search.trim()}%`);
      paramIndex++;
    }

    sql += ` ORDER BY mp.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1};`;
    params.push(limit, offset);

    const result = await query(sql, params);
    return result.rows;
  },

  /**
   * Busca un producto por su ID.
   * @param {number} id
   * @returns {Promise<Object|null>}
   */
  async findById(id) {
    const sql = `
      SELECT
        mp.*,
        s.first_name,
        s.last_name,
        s.profile_photo_path
      FROM market_products mp
      JOIN students s ON s.id = mp.student_id
      WHERE mp.id = $1;
    `;
    const result = await query(sql, [id]);
    return result.rows[0] || null;
  },

  /**
   * Actualiza un producto existente.
   * @param {number} id
   * @param {Object} data
   * @returns {Promise<Object>}
   */
  async update(id, { title, description, price, location, schedule, category, imageUrl }) {
    let sql = `
      UPDATE market_products
      SET title = $2,
          description = $3,
          price = $4,
          location = $5,
          schedule = $6,
          category = $7,
          updated_at = NOW()
    `;
    const params = [id, title, description, price, location, schedule, category];

    if (imageUrl !== undefined) {
      if (imageUrl === null) {
        sql += `, image_url = NULL`;
      } else {
        sql += `, image_url = $8`;
        params.push(imageUrl);
      }
    }
    
    sql += ` WHERE id = $1 RETURNING *;`;
    
    const result = await query(sql, params);
    return result.rows[0];
  },

  /**
   * Elimina un producto.
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    const sql = `DELETE FROM market_products WHERE id = $1 RETURNING id;`;
    const result = await query(sql, [id]);
    return result.rowCount > 0;
  },
};

module.exports = MarketProductModel;
