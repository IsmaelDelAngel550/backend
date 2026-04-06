/**
 * Controlador de Estudiantes.
 * Maneja las peticiones HTTP de administración de estudiantes.
 */
 
const StudentService = require('../services/student.service');
const { getProfilePhotoUrl, deleteFile, PROFILE_PHOTO_DIR } = require('../shared/providers/storage.provider');
const path = require('path');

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
   * GET /api/students/me/profile
   * Obtiene el perfil del estudiante autenticado.
   */
  async getMe(req, res, next) {
    try {
      const student = await StudentService.getById(req.user.id);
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

  /**
   * PATCH /api/students/me/profile-photo
   * Actualiza la foto de perfil del estudiante autenticado.
   */
  async updateProfilePhoto(req, res, next) {
    try {
      const file = req.files?.profilePhoto?.[0];
      if (!file) {
        return res.status(400).json({
          success: false,
          message: 'Debes adjuntar una imagen (profilePhoto).',
        });
      }

      // Obtener la información actual para borrar la foto previa si existe en el volumen
      const currentStudent = await StudentService.getById(req.user.id);
      if (currentStudent && currentStudent.profile_photo_path) {
        const oldUrl = currentStudent.profile_photo_path;
        const oldFilename = oldUrl.substring(oldUrl.lastIndexOf('/') + 1);
        if (oldFilename) {
          const oldFilePath = path.join(PROFILE_PHOTO_DIR, oldFilename);
          deleteFile(oldFilePath);
        }
      }

      const photoUrl = getProfilePhotoUrl(file.filename);
      const student = await StudentService.updateProfilePhoto(req.user.id, photoUrl);

      return res.status(200).json({
        success: true,
        message: 'Foto de perfil actualizada exitosamente.',
        data: student,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = StudentController;
