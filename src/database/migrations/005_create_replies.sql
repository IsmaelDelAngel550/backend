-- =============================================================
--  Red Social Privada Universitaria
--  Migración 005 – Tabla de respuestas (replies / hilos)
--
--  Ejecutar:
--    psql "$DATABASE_URL" -f src/database/migrations/005_create_replies.sql
-- =============================================================

CREATE TABLE IF NOT EXISTS replies (
    id              SERIAL          PRIMARY KEY,
    post_id         INTEGER         NOT NULL
                    REFERENCES posts (id) ON DELETE CASCADE,
    student_id      INTEGER         NOT NULL
                    REFERENCES students (id) ON DELETE CASCADE,
    content         TEXT            NOT NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_replies_post_id    ON replies (post_id);
CREATE INDEX IF NOT EXISTS idx_replies_student_id ON replies (student_id);
CREATE INDEX IF NOT EXISTS idx_replies_created_at ON replies (post_id, created_at ASC);

-- Reutilizar la función set_updated_at() creada en 001_init.sql
DROP TRIGGER IF EXISTS trg_replies_updated_at ON replies;
CREATE TRIGGER trg_replies_updated_at
    BEFORE UPDATE ON replies
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();
