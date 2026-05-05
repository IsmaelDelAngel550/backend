/**
 * Database Provider – Abstracts raw database access.
 * Services depend on this interface, NOT directly on pg.Pool.
 *
 * Estrategia de conexión (en orden de prioridad):
 *   1. DATABASE_URL  → inyectada por Dokploy (red interna Docker, sin SSL).
 *   2. DB_HOST / DB_PORT / DB_NAME / DB_USER / DB_PASSWORD  → fallback local.
 *
 * NOTA: No se activa SSL porque la URL de Dokploy usa la red interna de
 * Docker (hostname interno), donde SSL no está disponible ni es necesario.
 */

// dotenv garantiza que process.env.DATABASE_URL esté disponible al correr
// scripts standalone (ej. init_db.js). En Dokploy las vars ya están inyectadas
// y dotenv simplemente no hace nada si no hay archivo .env.
require('dotenv').config();

const { Pool } = require('pg');

let pool;

/**
 * Construye las opciones del Pool leyendo process.env directamente.
 * Así Dokploy puede inyectar DATABASE_URL sin necesidad de un archivo .env.
 */
const buildPoolOptions = () => {
  // Dokploy inyecta DATABASE_URL como variable de entorno del contenedor.
  // dotenv la carga desde .env cuando se trabaja en local.
  const databaseUrl = process.env.DATABASE_URL;

  if (databaseUrl) {
    console.log('[Database] Usando DATABASE_URL (Dokploy / red interna).');
    return {
      connectionString: databaseUrl,
      ssl: false, // red interna Docker — sin SSL
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    };
  }

  // Fallback para entorno local con variables individuales
  console.log('[Database] DATABASE_URL no encontrada, usando variables DB_* (local).');
  return {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    database: process.env.DB_NAME || 'uni_social_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    ssl: false,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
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
 * Imprime un mensaje de éxito o lanza un error fatal que detiene el proceso.
 */
const initializeDatabase = async () => {
  const client = await getPool().connect();
  try {
    await client.query('SELECT 1'); // ping

    // --- DB Patch para Courses ---
    try {
      await client.query(`ALTER TABLE communities ADD COLUMN IF NOT EXISTS is_course BOOLEAN DEFAULT FALSE;`);
      await client.query(`ALTER TABLE communities ADD COLUMN IF NOT EXISTS current_topic_index INT DEFAULT 0;`);
      await client.query(`
        CREATE TABLE IF NOT EXISTS community_topics (
          id SERIAL PRIMARY KEY,
          community_id INT REFERENCES communities(id) ON DELETE CASCADE,
          title VARCHAR(255) NOT NULL,
          order_index INT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
      console.log('[Database] Migraciones dev-auto aplicadas con éxito.');
    } catch(err) {
      console.error('[Database] Warning: Error auto-aplicando migraciones', err);
    }

    // --- DB Patch para Reportes y Penalizaciones ---
    // (Movido a migrations/010_create_reports_tables.sql)
    /*try {
      await client.query(`ALTER TABLE students ADD COLUMN IF NOT EXISTS penalty_until TIMESTAMP DEFAULT NULL;`);
      await client.query(`
        CREATE TABLE IF NOT EXISTS system_reports (
          id SERIAL PRIMARY KEY,
          reporter_id INT REFERENCES students(id) ON DELETE CASCADE,
          reported_student_id INT REFERENCES students(id) ON DELETE CASCADE,
          target_type VARCHAR(50) NOT NULL,
          target_id INT NOT NULL,
          community_id INT REFERENCES communities(id) ON DELETE CASCADE,
          subject VARCHAR(255) NOT NULL,
          description TEXT NOT NULL,
          evidence_image VARCHAR(255),
          status VARCHAR(50) DEFAULT 'pending',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
      console.log('[Database] Migraciones de Reportes aplicadas.');
    } catch(err) {}*/

    const mode = process.env.DATABASE_URL ? 'Red Interna Dokploy' : 'Local';
    console.log(`[Database] Conectado exitosamente a PostgreSQL (${mode}).`);
  } catch (err) {
    console.error('[Database] No se pudo conectar a PostgreSQL:', err.message);
    throw err;
  } finally {
    client.release();
  }
};

/** Run a parameterised query. */
const query = (text, params) => getPool().query(text, params);

/** Acquire a dedicated client (for transactions). */
const getClient = () => getPool().connect();

module.exports = { getPool, initializeDatabase, query, getClient };
