-- =============================================================
--  Migracion 002 - Agregar foto de perfil en students
--
--  Ejecutar:
--    psql "$DATABASE_URL" -f src/database/migrations/002_add_profile_photo_path.sql
-- =============================================================

ALTER TABLE students
ADD COLUMN IF NOT EXISTS profile_photo_path VARCHAR(500);
