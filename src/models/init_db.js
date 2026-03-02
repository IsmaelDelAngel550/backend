/**
 * Script de inicialización de la base de datos.
 * Crea las tablas necesarias si no existen.
 * Ejecutar con: node src/models/init_db.js
 */

const { pool } = require('../config/database');

const createTables = async () => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Tabla de alumnos / usuarios estudiantes
    await client.query(`
      CREATE TABLE IF NOT EXISTS students (
        id              SERIAL PRIMARY KEY,
        first_name      VARCHAR(100)  NOT NULL,
        last_name       VARCHAR(100)  NOT NULL,
        email           VARCHAR(255)  UNIQUE NOT NULL,
        password_hash   VARCHAR(255)  NOT NULL,
        voucher_path    VARCHAR(500),
        status          VARCHAR(20)   DEFAULT 'pending'
                        CHECK (status IN ('pending', 'approved', 'rejected')),
        created_at      TIMESTAMP     DEFAULT NOW(),
        updated_at      TIMESTAMP     DEFAULT NOW()
      );
    `);

    // Tabla de administradores
    await client.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id              SERIAL PRIMARY KEY,
        name            VARCHAR(200)  NOT NULL,
        email           VARCHAR(255)  UNIQUE NOT NULL,
        password_hash   VARCHAR(255)  NOT NULL,
        created_at      TIMESTAMP     DEFAULT NOW()
      );
    `);

    // Índices para búsquedas frecuentes
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_students_email ON students(email);
    `);
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_students_status ON students(status);
    `);

    // Tabla de registro pendiente (espejo ligero para auditoría)
    await client.query(`
      CREATE TABLE IF NOT EXISTS pending_registrations (
        id              SERIAL PRIMARY KEY,
        student_id      INTEGER REFERENCES students(id) ON DELETE CASCADE,
        file_path       VARCHAR(500),
        file_url        VARCHAR(500),
        submitted_at    TIMESTAMP     DEFAULT NOW(),
        reviewed_at     TIMESTAMP,
        review_status   VARCHAR(20)   DEFAULT 'pending'
                        CHECK (review_status IN ('pending', 'approved', 'rejected'))
      );
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_pending_reg_status ON pending_registrations(review_status);
    `);

    await client.query('COMMIT');
    console.log('[DB] Tablas creadas exitosamente.');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('[DB] Error al crear tablas:', error.message);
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
