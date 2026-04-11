/**
 * Controlador de Solicitudes de Moderador.
 */

const ModeratorService = require('../services/moderator.service');

const ModeratorController = {
  /** POST /api/moderator/apply */
  async apply(req, res, next) {
    try {
      const studentId = req.user.id;
      const { arguments: args } = req.body;

      const application = await ModeratorService.apply(studentId, args);

      return res.status(201).json({
        success: true,
        message: 'Solicitud enviada exitosamente.',
        data: application,
      });
    } catch (error) {
      next(error);
    }
  },

  /** GET /api/moderator/applications */
  async getApplications(req, res, next) {
    try {
      const { status } = req.query;
      const applications = await ModeratorService.getApplications(status || null);

      return res.status(200).json({
        success: true,
        message: 'Solicitudes obtenidas.',
        data: applications,
      });
    } catch (error) {
      next(error);
    }
  },

  /** PATCH /api/moderator/applications/:id/approve */
  async approve(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      const result = await ModeratorService.approve(id);

      return res.status(200).json({
        success: true,
        message: 'Solicitud aprobada. Rol actualizado a moderador.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  /** PATCH /api/moderator/applications/:id/reject */
  async reject(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      const result = await ModeratorService.reject(id);

      return res.status(200).json({
        success: true,
        message: 'Solicitud rechazada.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = ModeratorController;
