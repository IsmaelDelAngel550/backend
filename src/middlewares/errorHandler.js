/**
 * Middleware de manejo global de errores.
 * Captura todos los errores lanzados por controladores/servicios.
 * Incluye manejo especial para errores de Multer (carga de archivos).
 */

const multer = require('multer');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  // ── Multer file upload errors ──────────────────────────────────
  if (err instanceof multer.MulterError) {
    const multerMessages = {
      LIMIT_FILE_SIZE: 'El archivo excede el tamaño máximo permitido (5 MB).',
      LIMIT_UNEXPECTED_FILE: 'Campo de archivo inesperado. Usa "profilePhoto" o "voucher".',
      LIMIT_FILE_COUNT: 'Solo se permite subir un archivo a la vez.',
      LIMIT_PART_COUNT: 'Demasiadas partes en la solicitud.',
      LIMIT_FIELD_KEY: 'Nombre del campo demasiado largo.',
      LIMIT_FIELD_VALUE: 'Valor del campo demasiado largo.',
      LIMIT_FIELD_COUNT: 'Demasiados campos en la solicitud.',
    };
    return res.status(400).json({
      success: false,
      message: multerMessages[err.code] || `Error de carga de archivo: ${err.message}`,
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Error interno del servidor.';

  // Log del error en desarrollo
  if (process.env.NODE_ENV === 'development') {
    console.error(`[ERROR ${statusCode}]`, err.stack || err.message);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
