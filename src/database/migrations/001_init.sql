-- =============================================================
--  Red Social Privada Universitaria
--  Migración 001 – Esquema inicial
--
--  Ejecutar directamente en psql:
--    psql "$DATABASE_URL" -f src/database/migrations/001_init.sql
--
--  O mediante Node:
--    node src/models/init_db.js
-- =============================================================

-- ─── Extensiones opcionales ───────────────────────────────────
-- CREATE EXTENSION IF NOT EXISTS "pgcrypto";  -- útil para gen_random_uuid()

-- =============================================================
--  TABLA: students
--  Almacena los datos de los alumnos que solicitan registro.
--  status: pending → el admin aún no revisó la solicitud.
--          approved → cuenta activada, puede iniciar sesión.
--          rejected → solicitud denegada.
-- =============================================================
CREATE TABLE IF NOT EXISTS students (
    id              SERIAL          PRIMARY KEY,
    first_name      VARCHAR(100)    NOT NULL,
    last_name       VARCHAR(100)    NOT NULL,
    email           VARCHAR(255)    UNIQUE NOT NULL,
    password_hash   VARCHAR(255)    NOT NULL,
    profile_photo_path VARCHAR(500),                -- URL pública de la imagen en /uploads/profile_photos/
    voucher_path    VARCHAR(500),                   -- URL pública al PDF en /uploads/vouchers/
    status          VARCHAR(20)     NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- Índices para consultas frecuentes del panel admin
CREATE INDEX IF NOT EXISTS idx_students_email  ON students (email);
CREATE INDEX IF NOT EXISTS idx_students_status ON students (status);


-- =============================================================
--  TABLA: admins
--  Usuarios con privilegios de aprobación/rechazo de alumnos.
-- =============================================================
CREATE TABLE IF NOT EXISTS admins (
    id              SERIAL          PRIMARY KEY,
    name            VARCHAR(200)    NOT NULL,
    email           VARCHAR(255)    UNIQUE NOT NULL,
    password_hash   VARCHAR(255)    NOT NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);


-- =============================================================
--  TABLA: pending_registrations
--  Registro de auditoría: una fila por cada solicitud enviada.
--  Se destruye en cascada si se elimina el alumno.
-- =============================================================
CREATE TABLE IF NOT EXISTS pending_registrations (
    id              SERIAL          PRIMARY KEY,
    student_id      INTEGER         NOT NULL
                    REFERENCES students (id) ON DELETE CASCADE,
    file_path       VARCHAR(500),                   -- ruta absoluta en disco
    file_url        VARCHAR(500),                   -- URL pública accesible vía HTTP
    submitted_at    TIMESTAMP       NOT NULL DEFAULT NOW(),
    reviewed_at     TIMESTAMP,
    review_status   VARCHAR(20)     NOT NULL DEFAULT 'pending'
                    CHECK (review_status IN ('pending', 'approved', 'rejected'))
);

CREATE INDEX IF NOT EXISTS idx_pending_reg_status    ON pending_registrations (review_status);
CREATE INDEX IF NOT EXISTS idx_pending_reg_student   ON pending_registrations (student_id);


-- =============================================================
--  FUNCIÓN + TRIGGER: auto-actualizar updated_at en students
-- =============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_students_updated_at ON students;
CREATE TRIGGER trg_students_updated_at
    BEFORE UPDATE ON students
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();
