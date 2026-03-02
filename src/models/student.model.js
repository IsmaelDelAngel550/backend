/**
 * Modelo de Estudiante.
 * Encapsula las operaciones de base de datos relacionadas con estudiantes.
 */

const { query } = require('../config/database');

const StudentModel = {
  /**
   * Crea un nuevo registro de estudiante.
   * @param {Object} data - Datos del estudiante.
   * @returns {Promise<Object>} Estudiante creado.
   */
  async create({ firstName, lastName, email, passwordHash, voucherPath }) {
    const sql = `
      INSERT INTO students (first_name, last_name, email, password_hash, voucher_path)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, first_name, last_name, email, status, created_at;
    `;
    const result = await query(sql, [firstName, lastName, email, passwordHash, voucherPath]);
    return result.rows[0];
  },

  /**
   * Busca un estudiante por su correo electrónico.
   * @param {string} email - Correo institucional del estudiante.
   * @returns {Promise<Object|null>}
   */
  async findByEmail(email) {
    const sql = `SELECT * FROM students WHERE email = $1;`;
    const result = await query(sql, [email]);
    return result.rows[0] || null;
  },

  /**
   * Busca un estudiante por su ID.
   * @param {number} id - ID del estudiante.
   * @returns {Promise<Object|null>}
   */
  async findById(id) {
    const sql = `SELECT id, first_name, last_name, email, status, created_at, updated_at FROM students WHERE id = $1;`;
    const result = await query(sql, [id]);
    return result.rows[0] || null;
  },

  /**
   * Obtiene todos los estudiantes (para panel admin).
   * @param {string} [status] - Filtrar por estado.
   * @returns {Promise<Array>}
   */
  async findAll(status = null) {
    let sql = `SELECT id, first_name, last_name, email, voucher_path, status, created_at FROM students`;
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
   * Actualiza el estado de un estudiante (aprobar/rechazar).
   * @param {number} id - ID del estudiante.
   * @param {string} status - Nuevo estado ('approved' | 'rejected').
   * @returns {Promise<Object>}
   */
  async updateStatus(id, status) {
    const sql = `
      UPDATE students SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id, first_name, last_name, email, status, updated_at;
    `;
    const result = await query(sql, [status, id]);
    return result.rows[0];
  },
};

module.exports = StudentModel;
