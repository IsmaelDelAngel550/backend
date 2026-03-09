/**
 * Registration Repository.
 * Handles database operations for the pending_registrations / students table.
 * Depends on the Database Provider (injected), NOT directly on pg.
 */

const { query, getClient } = require('../../shared/providers/database.provider');

const RegistrationRepository = {
  /**
   * Insert a new pending registration inside a transaction.
   * If the DB insert fails the caller should clean up the uploaded file.
   *
   * @param {object} data
   * @param {string} data.firstName
   * @param {string} data.lastName
   * @param {string} data.email
   * @param {string} data.passwordHash
   * @param {string|null} data.filePath – relative URL to the voucher PDF
   * @returns {Promise<object>} the inserted row
   */
  async create({ firstName, lastName, email, passwordHash, filePath }) {
    const client = await getClient();
    try {
      await client.query('BEGIN');

      // 1. Insert into students
      const studentSql = `
        INSERT INTO students (first_name, last_name, email, password_hash, voucher_path, status)
        VALUES ($1, $2, $3, $4, $5, 'pending')
        RETURNING id, first_name, last_name, email, voucher_path, status, created_at;
      `;
      const studentResult = await client.query(studentSql, [
        firstName,
        lastName,
        email,
        passwordHash,
        filePath,
      ]);
      const student = studentResult.rows[0];

      // 2. Insert into pending_registrations (audit/review record)
      const pendingSql = `
        INSERT INTO pending_registrations (student_id, file_path, file_url, review_status)
        VALUES ($1, $2, $3, 'pending');
      `;
      await client.query(pendingSql, [
        student.id,
        filePath,   // file_path: same value (absolute URL or relative path)
        filePath,   // file_url: same value — both columns kept for schema compatibility
      ]);

      await client.query('COMMIT');
      return student;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  /**
   * Check whether an email is already registered.
   * @param {string} email
   * @returns {Promise<object|null>}
   */
  async findByEmail(email) {
    const sql = `SELECT id, email, status FROM students WHERE email = $1;`;
    const result = await query(sql, [email]);
    return result.rows[0] || null;
  },
};

module.exports = RegistrationRepository;
