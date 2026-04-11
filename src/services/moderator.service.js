/**
 * Servicio de Solicitudes de Moderador.
 */

const ModeratorApplicationModel = require('../models/moderator_application.model');
const StudentModel = require('../models/student.model');
const { query } = require('../config/database');

const ModeratorService = {
  /**
   * Envía una solicitud de moderador.
   */
  async apply(studentId, args) {
    if (!args || args.trim().length === 0) {
      const error = new Error('Debes incluir tus argumentos.');
      error.statusCode = 400;
      throw error;
    }

    // Verificar que no tenga una solicitud pendiente
    const existing = await ModeratorApplicationModel.findPendingByStudent(studentId);
    if (existing) {
      const error = new Error('Ya tienes una solicitud pendiente.');
      error.statusCode = 400;
      throw error;
    }

    // Obtener nombre del estudiante
    const student = await StudentModel.findById(studentId);
    if (!student) {
      const error = new Error('Estudiante no encontrado.');
      error.statusCode = 404;
      throw error;
    }

    const studentName = `${student.first_name} ${student.last_name}`;

    return ModeratorApplicationModel.create({
      studentId,
      studentName,
      arguments: args.trim(),
    });
  },

  /**
   * Lista solicitudes (para admin).
   */
  async getApplications(status = null) {
    return ModeratorApplicationModel.findAll(status);
  },

  /**
   * Aprueba una solicitud y cambia el rol del estudiante.
   */
  async approve(applicationId) {
    const app = await ModeratorApplicationModel.findById(applicationId);
    if (!app) {
      const error = new Error('Solicitud no encontrada.');
      error.statusCode = 404;
      throw error;
    }

    // Cambiar rol del estudiante a 'moderador'
    await query(
      `UPDATE students SET role = 'moderador' WHERE id = $1;`,
      [app.student_id]
    );

    return ModeratorApplicationModel.updateStatus(applicationId, 'approved');
  },

  /**
   * Rechaza una solicitud.
   */
  async reject(applicationId) {
    const app = await ModeratorApplicationModel.findById(applicationId);
    if (!app) {
      const error = new Error('Solicitud no encontrada.');
      error.statusCode = 404;
      throw error;
    }

    return ModeratorApplicationModel.updateStatus(applicationId, 'rejected');
  },
};

module.exports = ModeratorService;
