/**
 * Registration Controller.
 * Receives the multipart/form-data request, delegates to the service.
 * Does NOT know how files are stored (uses StorageProvider via service).
 */

const registrationService = require('./registration.service');
const registrationRepo = require('./registration.repository');

const RegistrationController = {
  /**
   * POST /api/auth/register
   * Expects multipart/form-data with fields: firstName, lastName, email, password
   * and optional file fields "profilePhoto" (image) and "voucher" (PDF).
   */
  async register(req, res, next) {
    try {
      const { firstName, lastName, email, password } = req.body;
      const voucherFile = req.files?.voucher?.[0] || null;
      const profilePhotoFile = req.files?.profilePhoto?.[0] || null;

      const student = await registrationService.execute({
        firstName,
        lastName,
        email,
        password,
        voucherFile,
        profilePhotoFile,
      });

      return res.status(201).json({
        success: true,
        message:
          'Tu solicitud ha sido recibida exitosamente. Nuestro equipo administrativo validará tu documentación; te notificaremos vía correo electrónico una vez que tu cuenta sea activada.',
        data: student,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/auth/status?email=xxx
   * Returns the registration status and rejection reason for the given email.
   */
  async checkStatus(req, res, next) {
    try {
      const { email } = req.query;
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'El parámetro email es requerido.',
        });
      }

      const student = await registrationRepo.findByEmail(email);
      if (!student) {
        return res.status(200).json({
          success: true,
          data: { status: 'not_found', rejectionReason: null },
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          status: student.status,
          rejectionReason: student.rejection_reason || null,
        },
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = RegistrationController;
