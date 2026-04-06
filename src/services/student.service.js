/**
 * Servicio de Estudiantes.
 * Lógica de negocio para operaciones CRUD de estudiantes.
 */

const StudentModel = require('../models/student.model');

const StudentService = {
  /**
   * Obtiene todos los estudiantes, opcionalmente filtrados por estado.
   * @param {string} [status] - Estado a filtrar.
   * @returns {Promise<Array>}
   */
  async getAll(status) {
    return StudentModel.findAll(status);
  },

  /**
   * Obtiene un estudiante por ID.
   * @param {number} id
   * @returns {Promise<Object>}
   */
  async getById(id) {
    const student = await StudentModel.findById(id);
    if (!student) {
      const error = new Error('Estudiante no encontrado.');
      error.statusCode = 404;
      throw error;
    }
    return student;
  },

  /**
   * Aprueba la solicitud de un estudiante.
   * @param {number} id
   * @returns {Promise<Object>}
   */
  async approve(id) {
    const student = await StudentModel.updateStatus(id, 'approved');
    if (!student) {
      const error = new Error('Estudiante no encontrado.');
      error.statusCode = 404;
      throw error;
    }
    return student;
  },

  /**
   * Rechaza la solicitud de un estudiante.
   * @param {number} id
   * @returns {Promise<Object>}
   */
  async reject(id, rejectionReason = null) {
    const student = await StudentModel.updateStatus(id, 'rejected', rejectionReason);
    if (!student) {
      const error = new Error('Estudiante no encontrado.');
      error.statusCode = 404;
      throw error;
    }
    return student;
  },

  /**
   * Actualiza la foto de perfil de un estudiante.
   * @param {number} id
   * @param {string} profilePhotoPath
   * @returns {Promise<Object>}
   */
  async updateProfilePhoto(id, profilePhotoPath) {
    const student = await StudentModel.updateProfilePhoto(id, profilePhotoPath);
    if (!student) {
      const error = new Error('Estudiante no encontrado.');
      error.statusCode = 404;
      throw error;
    }
    return student;
  },
};

module.exports = StudentService;
