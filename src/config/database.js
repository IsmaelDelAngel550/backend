/**
 * Configuración del Pool de conexiones a PostgreSQL.
 * Re-exporta desde el Database Provider (Inyección de Dependencias).
 */

const { getPool, initializeDatabase, query, getClient } = require('../shared/providers/database.provider');

// Alias "pool" para compatibilidad con código existente
const pool = getPool();

module.exports = { pool, query, getClient, initializeDatabase };

