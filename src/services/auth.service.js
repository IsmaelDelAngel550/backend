/**
 * Servicio de Autenticación.
 * Contiene la lógica de negocio para registro y login de estudiantes.
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const StudentModel = require('../models/student.model');
const { query } = require('../config/database');
const { env } = require('../config');

const SALT_ROUNDS = 12;

const AuthService = {
  /**
   * Registra un nuevo estudiante con estado 'pending'.
   * @param {Object} data - Datos del formulario de registro.
   * @returns {Promise<Object>} Estudiante creado (sin password).
   */
  async registerStudent({ firstName, lastName, email, password, voucherPath }) {
    // Verificar si el correo ya existe
    const existing = await StudentModel.findByEmail(email);
    if (existing) {
      const error = new Error('El correo electrónico ya está registrado.');
      error.statusCode = 409;
      throw error;
    }

    // Hash de la contraseña
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Crear estudiante en la BD
    const student = await StudentModel.create({
      firstName,
      lastName,
      email,
      passwordHash,
      voucherPath: voucherPath || null,
    });

    return student;
  },

  /**
   * Inicia sesión de un estudiante aprobado.
   * @param {string} email - Correo institucional.
   * @param {string} password - Contraseña en texto plano.
   * @returns {Promise<Object>} Token JWT y datos del estudiante.
   */
  async loginStudent(email, password) {
    // Buscar estudiante
    const student = await StudentModel.findByEmail(email);
    if (!student) {
      const error = new Error('Credenciales inválidas.');
      error.statusCode = 401;
      throw error;
    }

    // Verificar estado de la cuenta
    if (student.status === 'pending') {
      const error = new Error('Tu cuenta aún está pendiente de aprobación por el equipo administrativo.');
      error.statusCode = 403;
      throw error;
    }
    if (student.status === 'rejected') {
      const error = new Error('Tu solicitud de registro fue rechazada. Contacta al administrador.');
      error.statusCode = 403;
      throw error;
    }

    // Comparar contraseña
    const isMatch = await bcrypt.compare(password, student.password_hash);
    if (!isMatch) {
      const error = new Error('Credenciales inválidas.');
      error.statusCode = 401;
      throw error;
    }

    // Generar JWT
    const payload = {
      id: student.id,
      email: student.email,
      role: student.role || 'student',
    };
    const token = jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.expiresIn });

    return {
      token,
      student: {
        id: student.id,
        firstName: student.first_name,
        lastName: student.last_name,
        email: student.email,
        profilePhotoPath: student.profile_photo_path || null,
        status: student.status,
        role: student.role || 'student',
      },
    };
  },
  /**
   * Inicia sesión de un administrador.
   * @param {string} email
   * @param {string} password
   * @returns {Promise<Object>} Token JWT y datos del admin.
   */
  async loginAdmin(email, password) {
    const result = await query(
      'SELECT * FROM admins WHERE email = $1',
      [email]
    );
    const admin = result.rows[0];
    if (!admin) {
      const error = new Error('Credenciales inválidas.');
      error.statusCode = 401;
      throw error;
    }

    const isMatch = await bcrypt.compare(password, admin.password_hash);
    if (!isMatch) {
      const error = new Error('Credenciales inválidas.');
      error.statusCode = 401;
      throw error;
    }

    const payload = { id: admin.id, email: admin.email, role: 'admin' };
    const token = jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.expiresIn });

    return {
      token,
      admin: { id: admin.id, name: admin.name, email: admin.email },
    };
  },
};

module.exports = AuthService;
