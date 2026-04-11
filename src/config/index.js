/**
 * Índice de configuración.
 * Re-exporta todos los módulos de configuración.
 */

const env = require('./env');
const db = require('./database');

module.exports = { env, db };
