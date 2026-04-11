/**
 * Modelo de Bus Locations.
 * Operaciones de base de datos para reportes de ubicación de buses.
 */

const { query } = require('../config/database');

const BusLocationModel = {
  /**
   * Crea un nuevo reporte de bus.
   */
  async create({ studentId, latitude, longitude, icon }) {
    const sql = `
      INSERT INTO bus_locations (student_id, latitude, longitude, icon, status)
      VALUES ($1, $2, $3, $4, 'active')
      RETURNING *;
    `;
    const result = await query(sql, [studentId, latitude, longitude, icon || 'bus_red']);
    return result.rows[0];
  },

  /**
   * Busca el reporte activo de un estudiante.
   */
  async findActiveByStudent(studentId) {
    const sql = `
      SELECT * FROM bus_locations
      WHERE student_id = $1 AND status = 'active'
      ORDER BY created_at DESC LIMIT 1;
    `;
    const result = await query(sql, [studentId]);
    return result.rows[0] || null;
  },

  /**
   * Obtiene todos los reportes activos que tienen menos de 10 minutos.
   */
  async findAllActive() {
    const sql = `
      SELECT bl.*, s.first_name, s.last_name
      FROM bus_locations bl
      JOIN students s ON s.id = bl.student_id
      WHERE bl.status = 'active'
        AND bl.created_at > NOW() - INTERVAL '10 minutes'
      ORDER BY bl.created_at DESC;
    `;
    const result = await query(sql);
    return result.rows;
  },

  /**
   * Marca un reporte como finalizado.
   */
  async finish(id) {
    const sql = `
      UPDATE bus_locations SET status = 'finished'
      WHERE id = $1 RETURNING *;
    `;
    const result = await query(sql, [id]);
    return result.rows[0];
  },

  /**
   * Elimina un reporte.
   */
  async delete(id) {
    const sql = `DELETE FROM bus_locations WHERE id = $1;`;
    await query(sql, [id]);
  },

  /**
   * Auto-expira reportes con más de 10 minutos.
   */
  async expireOld() {
    const sql = `
      UPDATE bus_locations SET status = 'finished'
      WHERE status = 'active'
        AND created_at <= NOW() - INTERVAL '10 minutes';
    `;
    await query(sql);
  },
};

module.exports = BusLocationModel;
