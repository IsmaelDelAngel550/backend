/**
 * Controlador de Autenticación.
 * Maneja las peticiones HTTP de registro y login.
 */

const AuthService = require('../services/auth.service');

const AuthController = {
  /**
   * POST /api/auth/register
   * Registra un nuevo estudiante.
   */
  async register(req, res, next) {
    try {
      const { firstName, lastName, email, password } = req.body;

      // El archivo subido por multer
      const voucherPath = req.file ? req.file.path : null;

      const student = await AuthService.registerStudent({
        firstName,
        lastName,
        email,
        password,
        voucherPath,
      });

      return res.status(201).json({
        success: true,
        message: 'Tu solicitud ha sido recibida exitosamente. Nuestro equipo administrativo validará tu documentación; te notificaremos vía correo electrónico una vez que tu cuenta sea activada.',
        data: student,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * POST /api/auth/login
   * Inicia sesión de un estudiante.
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      const result = await AuthService.loginStudent(email, password);

      return res.status(200).json({
        success: true,
        message: 'Inicio de sesión exitoso.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
  /**
   * POST /api/auth/admin/login
   * Inicia sesión de un administrador.
   */
  async adminLogin(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.loginAdmin(email, password);
      return res.status(200).json({
        success: true,
        message: 'Inicio de sesión exitoso.',
        token: result.token,
        data: result.admin,
      });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = AuthController;
