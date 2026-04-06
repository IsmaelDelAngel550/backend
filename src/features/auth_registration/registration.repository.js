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
  * @param {string|null} data.voucherPath      – URL to the voucher PDF
  * @param {string|null} data.profilePhotoPath – URL to the profile photo
   * @returns {Promise<object>} the inserted row
   */
  async create({ firstName, lastName, email, passwordHash, voucherPath, profilePhotoPath }) {
    const client = await getClient();
    try {
      await client.query('BEGIN');

      // 1. Insert into students
      const studentSql = `
        INSERT INTO students (first_name, last_name, email, password_hash, profile_photo_path, voucher_path, status)
        VALUES ($1, $2, $3, $4, $5, $6, 'pending')
        RETURNING id, first_name, last_name, email, profile_photo_path, voucher_path, status, created_at;
      `;
      const studentResult = await client.query(studentSql, [
        firstName,
        lastName,
        email,
        passwordHash,
        profilePhotoPath,
        voucherPath,
      ]);
      const student = studentResult.rows[0];

      // 2. Insert into pending_registrations (audit/review record)
      const pendingSql = `
        INSERT INTO pending_registrations (student_id, file_path, file_url, review_status)
        VALUES ($1, $2, $3, 'pending');
      `;
      await client.query(pendingSql, [
        student.id,
        voucherPath,   // file_path: voucher URL/path
        voucherPath,   // file_url: voucher URL/path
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
    const sql = `SELECT id, email, status, rejection_reason FROM students WHERE email = $1;`;
    const result = await query(sql, [email]);
    return result.rows[0] || null;
  },

  /**
   * Delete a student and associated pending_registrations by email.
   * Used to allow re-registration after rejection.
   * @param {string} email
   */
  async deleteByEmail(email) {
    const client = await getClient();
    try {
      await client.query('BEGIN');

      // Get student id first
      const studentResult = await client.query(
        `SELECT id FROM students WHERE email = $1;`,
        [email]
      );
      if (studentResult.rows[0]) {
        const studentId = studentResult.rows[0].id;
        // Delete pending_registrations first (FK reference)
        await client.query(
          `DELETE FROM pending_registrations WHERE student_id = $1;`,
          [studentId]
        );
      }
      // Delete student record
      await client.query(
        `DELETE FROM students WHERE email = $1;`,
        [email]
      );

      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },
};

module.exports = RegistrationRepository;
