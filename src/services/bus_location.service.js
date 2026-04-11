/**
 * Servicio de Bus Locations.
 */

const BusLocationModel = require('../models/bus_location.model');

const BusLocationService = {
  async reportArrival(studentId, latitude, longitude) {
    // Expirar reportes viejos primero
    await BusLocationModel.expireOld();

    // Verificar si ya tiene un reporte activo
    const existing = await BusLocationModel.findActiveByStudent(studentId);
    if (existing) {
      const error = new Error('Ya tienes un reporte de bus activo.');
      error.statusCode = 400;
      throw error;
    }

    return BusLocationModel.create({
      studentId,
      latitude,
      longitude,
      icon: 'bus_red',
    });
  },

  async cancelReport(studentId) {
    const existing = await BusLocationModel.findActiveByStudent(studentId);
    if (!existing) {
      const error = new Error('No tienes un reporte activo.');
      error.statusCode = 404;
      throw error;
    }

    return BusLocationModel.finish(existing.id);
  },

  async getActiveReports() {
    // Expirar viejos antes de devolver
    await BusLocationModel.expireOld();
    return BusLocationModel.findAllActive();
  },
};

module.exports = BusLocationService;
