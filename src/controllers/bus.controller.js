/**
 * Controlador de Bus Locations.
 */

const BusLocationService = require('../services/bus_location.service');

const BusController = {
  /** POST /api/bus/report */
  async report(req, res, next) {
    try {
      const studentId = req.user.id;
      const { latitude, longitude } = req.body;

      if (!latitude || !longitude) {
        return res.status(400).json({
          success: false,
          message: 'Latitud y longitud son obligatorios.',
        });
      }

      const report = await BusLocationService.reportArrival(
        studentId,
        parseFloat(latitude),
        parseFloat(longitude)
      );

      return res.status(201).json({
        success: true,
        message: 'Reporte de bus creado.',
        data: report,
      });
    } catch (error) {
      next(error);
    }
  },

  /** DELETE /api/bus/report */
  async cancel(req, res, next) {
    try {
      const studentId = req.user.id;
      const report = await BusLocationService.cancelReport(studentId);

      return res.status(200).json({
        success: true,
        message: 'Reporte cancelado.',
        data: report,
      });
    } catch (error) {
      next(error);
    }
  },

  /** GET /api/bus/active */
  async getActive(req, res, next) {
    try {
      const reports = await BusLocationService.getActiveReports();

      return res.status(200).json({
        success: true,
        message: 'Reportes activos obtenidos.',
        data: reports,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = BusController;
