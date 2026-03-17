-- =============================================================
--  Red Social Privada Universitaria
--  Migración 004 – Tabla de publicaciones (posts)
--
--  Ejecutar:
--    psql "$DATABASE_URL" -f src/database/migrations/004_create_posts.sql
-- =============================================================

CREATE TABLE IF NOT EXISTS posts (
    id              SERIAL          PRIMARY KEY,
    student_id      INTEGER         NOT NULL
                    REFERENCES students (id) ON DELETE CASCADE,
    content         TEXT            NOT NULL,
    image_url       VARCHAR(500),
    created_at      TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP       NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_posts_student_id  ON posts (student_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at  ON posts (created_at DESC);

-- Reutilizar la función set_updated_at() creada en 001_init.sql
DROP TRIGGER IF EXISTS trg_posts_updated_at ON posts;
CREATE TRIGGER trg_posts_updated_at
    BEFORE UPDATE ON posts
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();
