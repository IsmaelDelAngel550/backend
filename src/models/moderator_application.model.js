/**
 * Modelo de Moderator Applications.
 */

const { query } = require('../config/database');

const ModeratorApplicationModel = {
  /**
   * Crea una nueva solicitud de moderador.
   */
  async create({ studentId, studentName, arguments: args }) {
    const sql = `
      INSERT INTO moderator_applications (student_id, student_name, arguments, status)
      VALUES ($1, $2, $3, 'pending')
      RETURNING *;
    `;
    const result = await query(sql, [studentId, studentName, args]);
    return result.rows[0];
  },

  /**
   * Verifica si un estudiante ya tiene una solicitud pendiente.
   */
  async findPendingByStudent(studentId) {
    const sql = `
      SELECT * FROM moderator_applications
      WHERE student_id = $1 AND status = 'pending'
      LIMIT 1;
    `;
    const result = await query(sql, [studentId]);
    return result.rows[0] || null;
  },

  /**
   * Lista todas las solicitudes filtradas por status.
   */
  async findAll(status = null) {
    let sql = `SELECT * FROM moderator_applications`;
    const params = [];
    if (status) {
      sql += ` WHERE status = $1`;
      params.push(status);
    }
    sql += ` ORDER BY created_at DESC;`;
    const result = await query(sql, params);
    return result.rows;
  },

  /**
   * Actualiza el status de una solicitud.
   */
  async updateStatus(id, status) {
    const sql = `
      UPDATE moderator_applications
      SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *;
    `;
    const result = await query(sql, [status, id]);
    return result.rows[0] || null;
  },

  /**
   * Obtiene una solicitud por ID.
   */
  async findById(id) {
    const sql = `SELECT * FROM moderator_applications WHERE id = $1;`;
    const result = await query(sql, [id]);
    return result.rows[0] || null;
  },

  /**
   * Elimina una solicitud.
   */
  async delete(id) {
    await query(`DELETE FROM moderator_applications WHERE id = $1;`, [id]);
  },
};

module.exports = ModeratorApplicationModel;
