/**
 * Controlador de Estudiantes.
 * Maneja las peticiones HTTP de administración de estudiantes.
 */

const StudentService = require('../services/student.service');

const StudentController = {
  /**
   * GET /api/students
   * Obtiene lista de estudiantes (admin).
   */
  async getAll(req, res, next) {
    try {
      const { status } = req.query;
      const students = await StudentService.getAll(status);
      return res.status(200).json({ success: true, data: students });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/students/:id
   * Obtiene un estudiante por ID.
   */
  async getById(req, res, next) {
    try {
      const student = await StudentService.getById(parseInt(req.params.id, 10));
      return res.status(200).json({ success: true, data: student });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PATCH /api/students/:id/approve
   * Aprueba la solicitud de un estudiante.
   */
  async approve(req, res, next) {
    try {
      const student = await StudentService.approve(parseInt(req.params.id, 10));
      return res.status(200).json({
        success: true,
        message: 'Estudiante aprobado exitosamente.',
        data: student,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PATCH /api/students/:id/reject
   * Rechaza la solicitud de un estudiante.
   */
  async reject(req, res, next) {
    try {
      const { rejectionReason } = req.body || {};
      const student = await StudentService.reject(
        parseInt(req.params.id, 10),
        rejectionReason || null,
      );
      return res.status(200).json({
        success: true,
        message: 'Estudiante rechazado.',
        data: student,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = StudentController;
