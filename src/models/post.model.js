/**
 * Modelo de Publicación (Post).
 * Encapsula las operaciones de base de datos relacionadas con publicaciones.
 */

const { query } = require('../config/database');

const PostModel = {
  /**
   * Crea una nueva publicación.
   * @param {Object} data
   * @returns {Promise<Object>}
   */
  async create({ studentId, content, imageUrl }) {
    const sql = `
      INSERT INTO posts (student_id, content, image_url)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    const result = await query(sql, [studentId, content, imageUrl || null]);
    return result.rows[0];
  },

  /**
   * Obtiene todas las publicaciones con datos del autor, ordenadas por fecha DESC.
   * @param {number} limit
   * @param {number} offset
   * @returns {Promise<Array>}
   */
  async findAll(limit = 50, offset = 0) {
    const sql = `
      SELECT
        p.id,
        p.student_id,
        p.content,
        p.image_url,
        p.created_at,
        p.updated_at,
        s.first_name,
        s.last_name,
        s.profile_photo_path,
        (SELECT COUNT(*)::int FROM replies r WHERE r.post_id = p.id) AS reply_count
      FROM posts p
      JOIN students s ON s.id = p.student_id
      ORDER BY p.created_at DESC
      LIMIT $1 OFFSET $2;
    `;
    const result = await query(sql, [limit, offset]);
    return result.rows;
  },

  /**
   * Busca una publicación por su ID.
   * @param {number} id
   * @returns {Promise<Object|null>}
   */
  async findById(id) {
    const sql = `
      SELECT
        p.*,
        s.first_name,
        s.last_name,
        s.profile_photo_path,
        (SELECT COUNT(*)::int FROM replies r WHERE r.post_id = p.id) AS reply_count
      FROM posts p
      JOIN students s ON s.id = p.student_id
      WHERE p.id = $1;
    `;
    const result = await query(sql, [id]);
    return result.rows[0] || null;
  },

  /**
   * Actualiza una publicación.
   * @param {number} id
   * @param {Object} data
   * @returns {Promise<Object>}
   */
  async update(id, { content, imageUrl }) {
    const sql = `
      UPDATE posts
      SET content = COALESCE($2, content),
          image_url = COALESCE($3, image_url)
      WHERE id = $1
      RETURNING *;
    `;
    const result = await query(sql, [id, content, imageUrl]);
    return result.rows[0];
  },

  /**
   * Elimina una publicación.
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    const sql = `DELETE FROM posts WHERE id = $1 RETURNING id;`;
    const result = await query(sql, [id]);
    return result.rowCount > 0;
  },
};

module.exports = PostModel;
