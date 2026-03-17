/**
 * Modelo de Respuesta (Reply).
 * Encapsula las operaciones de base de datos para respuestas a publicaciones.
 */

const { query } = require('../config/database');

const ReplyModel = {
  /**
   * Crea una nueva respuesta a un post.
   * @param {Object} data
   * @returns {Promise<Object>}
   */
  async create({ postId, studentId, content }) {
    const sql = `
      INSERT INTO replies (post_id, student_id, content)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    const result = await query(sql, [postId, studentId, content]);
    return result.rows[0];
  },

  /**
   * Obtiene las respuestas de un post con datos del autor (orden cronológico ASC).
   * @param {number} postId
   * @param {number} limit
   * @param {number} offset
   * @returns {Promise<Array>}
   */
  async findByPostId(postId, limit = 100, offset = 0) {
    const sql = `
      SELECT
        r.id,
        r.post_id,
        r.student_id,
        r.content,
        r.created_at,
        r.updated_at,
        s.first_name,
        s.last_name,
        s.profile_photo_path
      FROM replies r
      JOIN students s ON s.id = r.student_id
      WHERE r.post_id = $1
      ORDER BY r.created_at ASC
      LIMIT $2 OFFSET $3;
    `;
    const result = await query(sql, [postId, limit, offset]);
    return result.rows;
  },

  /**
   * Cuenta el total de respuestas de un post.
   * @param {number} postId
   * @returns {Promise<number>}
   */
  async countByPostId(postId) {
    const sql = `SELECT COUNT(*)::int AS count FROM replies WHERE post_id = $1;`;
    const result = await query(sql, [postId]);
    return result.rows[0].count;
  },

  /**
   * Busca una respuesta por su ID (con datos del autor).
   * @param {number} id
   * @returns {Promise<Object|null>}
   */
  async findById(id) {
    const sql = `
      SELECT
        r.*,
        s.first_name,
        s.last_name,
        s.profile_photo_path
      FROM replies r
      JOIN students s ON s.id = r.student_id
      WHERE r.id = $1;
    `;
    const result = await query(sql, [id]);
    return result.rows[0] || null;
  },

  /**
   * Actualiza el contenido de una respuesta.
   * @param {number} id
   * @param {Object} data
   * @returns {Promise<Object>}
   */
  async update(id, { content }) {
    const sql = `
      UPDATE replies
      SET content = $2
      WHERE id = $1
      RETURNING *;
    `;
    const result = await query(sql, [id, content]);
    return result.rows[0];
  },

  /**
   * Elimina una respuesta.
   * @param {number} id
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    const sql = `DELETE FROM replies WHERE id = $1 RETURNING id;`;
    const result = await query(sql, [id]);
    return result.rowCount > 0;
  },
};

module.exports = ReplyModel;
