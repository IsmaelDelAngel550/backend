/**
 * Script de inicialización de la base de datos.
 * Lee y ejecuta la migración SQL ubicada en:
 *   src/database/migrations/001_init.sql
 *
 * Uso:
 *   node src/models/init_db.js
 *
 * O directamente con psql:
 *   psql "$DATABASE_URL" -f src/database/migrations/001_init.sql
 */

require('dotenv').config();

const fs   = require('fs');
const path = require('path');
const { getPool } = require('../shared/providers/database.provider');

const MIGRATION_FILE = path.join(
  __dirname,
  '../database/migrations/001_init.sql'
);

const createTables = async () => {
  const sql    = fs.readFileSync(MIGRATION_FILE, 'utf8');
  const pool   = getPool();
  const client = await pool.connect();

  try {
    console.log('[DB] Ejecutando migración 001_init.sql…');
    await client.query(sql);
    console.log('[DB] Tablas creadas / verificadas exitosamente.');
  } catch (error) {
    console.error('[DB] Error al ejecutar la migración:', error.message);
    throw error;
  } finally {
    client.release();
  }
};

// Ejecución directa del script
if (require.main === module) {
  createTables()
    .then(() => {
      console.log('[DB] Inicialización completada.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[DB] Fallo en la inicialización:', err);
      process.exit(1);
    });
}

module.exports = { createTables };
