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

      const sql = `
        INSERT INTO students (first_name, last_name, email, password_hash, voucher_path, status)
        VALUES ($1, $2, $3, $4, $5, 'pending')
        RETURNING id, first_name, last_name, email, voucher_path, status, created_at;
      `;
      const result = await client.query(sql, [
        firstName,
        lastName,
        email,
        passwordHash,
        filePath,
      ]);

      await client.query('COMMIT');
      return result.rows[0];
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
