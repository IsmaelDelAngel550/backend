/**
 * Servicio de Bus Locations.
 */

const BusLocationModel = require('../models/bus_location.model');


// Coordenadas de paradas de autobús (deben coincidir con el frontend)
const BUS_STOPS = [
  { name: 'FADU', lat: 22.275061, lng: -97.864159 },
  { name: 'Comercio', lat: 22.275057, lng: -97.862857 },
  { name: 'Parada Noroeste', lat: 22.278268, lng: -97.865288 },
  { name: 'Ingeniería', lat: 22.277076, lng: -97.865416 },
  { name: 'Gimnasio', lat: 22.275938, lng: -97.859497 },
  { name: 'Entrada Blvd', lat: 22.278874, lng: -97.861089 },
  { name: 'Derecho', lat: 22.275606, lng: -97.865422 }
];

function getDistanceInMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Radio de la tierra en metros
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

const BusLocationService = {
  async reportArrival(studentId, latitude, longitude) {

    let closestDistance = Infinity;
    for (const stop of BUS_STOPS) {
      const dist = getDistanceInMeters(latitude, longitude, stop.lat, stop.lng);
      if (dist < closestDistance) {
        closestDistance = dist;
      }
    }

    if (closestDistance > 10.0) {
      const error = new Error('Para reportar el bus, debes estar a 10 metros o menos de una de las paradas oficiales.');
      error.statusCode = 400;
      throw error;
    }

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
