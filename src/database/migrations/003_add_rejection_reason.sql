-- =============================================================
--  Migracion 003  Agregar motivo de rechazo en students
--
--  Ejecutar:
--    psql "$DATABASE_URL" -f src/database/migrations/003_add_rejection_reason.sql
-- =============================================================

ALTER TABLE students
ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

ALTER TABLE pending_registrations
ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
