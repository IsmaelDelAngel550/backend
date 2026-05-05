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
  async create({ firstName, lastName, email, passwordHash, profilePhotoPath, voucherPath }) {
    const sql = `
      INSERT INTO students (first_name, last_name, email, password_hash, profile_photo_path, voucher_path)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, first_name, last_name, email, status, created_at;
    `;
    const result = await query(sql, [
      firstName,
      lastName,
      email,
      passwordHash,
      profilePhotoPath,
      voucherPath,
    ]);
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
    const sql = `SELECT id, first_name, last_name, email, profile_photo_path, voucher_path, status, penalty_until, created_at, updated_at FROM students WHERE id = $1;`;
    const result = await query(sql, [id]);
    return result.rows[0] || null;
  },

  /**
   * Obtiene todos los estudiantes (para panel admin).
   * @param {string} [status] - Filtrar por estado.
   * @returns {Promise<Array>}
   */
  async findAll(status = null) {
    let sql = `SELECT id, first_name, last_name, email, profile_photo_path, voucher_path, status, created_at FROM students`;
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
  async updateStatus(id, status, rejectionReason = null) {
    const { getClient } = require('../shared/providers/database.provider');
    const client = await getClient();
    try {
      await client.query('BEGIN');

      // Update main student record (store rejection_reason when rejecting, clear when approving)
      const reason = status === 'rejected' ? rejectionReason : null;
      const studentResult = await client.query(
        `UPDATE students
         SET status = $1, rejection_reason = $3, updated_at = NOW()
         WHERE id = $2
         RETURNING id, first_name, last_name, email, status, rejection_reason, updated_at;`,
        [status, id, reason]
      );

      // Sync pending_registrations review_status + rejection_reason
      await client.query(
        `UPDATE pending_registrations
         SET review_status = $1, rejection_reason = $3, reviewed_at = NOW()
         WHERE student_id = $2
           AND review_status = 'pending';`,
        [status, id, reason]
      );

      await client.query('COMMIT');
      return studentResult.rows[0];
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  /**
   * Actualiza la foto de perfil de un estudiante.
   * @param {number} id - ID del estudiante.
   * @param {string} profilePhotoPath - Nueva URL de la foto.
   * @returns {Promise<Object>}
   */
  async updateProfilePhoto(id, profilePhotoPath) {
    const sql = `
      UPDATE students
      SET profile_photo_path = $2, updated_at = NOW()
      WHERE id = $1
      RETURNING id, first_name, last_name, email, profile_photo_path, status, updated_at;
    `;
    const result = await query(sql, [id, profilePhotoPath]);
    return result.rows[0] || null;
  },
};

module.exports = StudentModel;
