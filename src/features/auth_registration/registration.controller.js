/**
 * Registration Controller.
 * Receives the multipart/form-data request, delegates to the service.
 * Does NOT know how files are stored (uses StorageProvider via service).
 */

const registrationService = require('./registration.service');

const RegistrationController = {
  /**
   * POST /api/auth/register
   * Expects multipart/form-data with fields: firstName, lastName, email, password
   * and an optional file field "voucher" (PDF).
   */
  async register(req, res, next) {
    try {
      const { firstName, lastName, email, password } = req.body;
      const file = req.file || null;

      const student = await registrationService.execute({
        firstName,
        lastName,
        email,
        password,
        file,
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
};

module.exports = RegistrationController;
