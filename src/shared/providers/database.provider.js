/**
 * Database Provider – Abstracts raw database access.
 * Services depend on this interface, NOT directly on pg.Pool.
 *
 * Estrategia de conexión (prioridad):
 *   1. DATABASE_URL  → cadena de conexión completa (Dokploy / producción)
 *   2. DB_HOST / DB_PORT / DB_NAME / DB_USER / DB_PASSWORD  → fallback local
 */

const { Pool } = require('pg');
const env = require('../../config/env');

let pool;

/**
 * Construye las opciones del Pool.
 * Si DATABASE_URL está definida la usa directamente; de lo contrario usa
 * las variables individuales.
 */
const buildPoolOptions = () => {
  const base = {
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
    ssl: env.nodeEnv === 'production' ? { rejectUnauthorized: false } : false,
  };

  if (env.db.connectionString) {
    return { ...base, connectionString: env.db.connectionString };
  }

  return {
    ...base,
    host: env.db.host,
    port: env.db.port,
    database: env.db.database,
    user: env.db.user,
    password: env.db.password,
  };
};

/**
 * Get (or create) the singleton pool.
 */
const getPool = () => {
  if (!pool) {
    pool = new Pool(buildPoolOptions());

    pool.on('error', (err) => {
      console.error('[Database] Error inesperado en el pool:', err.message);
      process.exit(-1);
    });
  }
  return pool;
};

/**
 * Intenta conectar a la base de datos al iniciar el servidor.
 * Imprime un mensaje de éxito o lanza un error fatal.
 */
const initializeDatabase = async () => {
  const client = await getPool().connect();
  try {
    await client.query('SELECT 1'); // ping
    const mode = env.db.connectionString ? 'Red Interna' : 'Local';
    console.log(`[Database] Conectado exitosamente a PostgreSQL (${mode}).`);
  } catch (err) {
    console.error('[Database] No se pudo conectar a PostgreSQL:', err.message);
    throw err; // el servidor debe detenerse si la DB no responde
  } finally {
    client.release();
  }
};

/**
 * Run a parameterised query.
 */
const query = (text, params) => getPool().query(text, params);

/**
 * Acquire a dedicated client (for transactions).
 */
const getClient = () => getPool().connect();

module.exports = { getPool, initializeDatabase, query, getClient };
