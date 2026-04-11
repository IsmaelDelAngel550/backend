/**
 * Middleware de validación para registro y login.
 * Utiliza express-validator para validar las entradas.
 */

const { body, validationResult } = require('express-validator');

/**
 * Procesa los resultados de validación y responde con errores si existen.
 */
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Error de validación.',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

/**
 * Reglas de validación para el registro de estudiante.
 */
const registerValidation = [
  body('firstName')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio.')
    .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres.'),

  body('lastName')
    .trim()
    .notEmpty().withMessage('Los apellidos son obligatorios.')
    .isLength({ min: 2, max: 100 }).withMessage('Los apellidos deben tener entre 2 y 100 caracteres.'),

  body('email')
    .trim()
    .notEmpty().withMessage('El correo electrónico es obligatorio.')
    .isEmail().withMessage('Formato de correo electrónico inválido.')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria.')
    .isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres.'),

  handleValidation,
];

/**
 * Reglas de validación para el login.
 */
const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('El correo electrónico es obligatorio.')
    .isEmail().withMessage('Formato de correo electrónico inválido.')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('La contraseña es obligatoria.'),

  handleValidation,
];

module.exports = { registerValidation, loginValidation };
