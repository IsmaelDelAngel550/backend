-- =============================================================
--  Migración 006 – Tabla de productos del marketplace
--
--  Ejecutar:
--    psql "$DATABASE_URL" -f src/database/migrations/006_create_market_products.sql
-- =============================================================

CREATE TABLE IF NOT EXISTS market_products (
    id          SERIAL          PRIMARY KEY,
    student_id  INTEGER         NOT NULL
                REFERENCES students (id) ON DELETE CASCADE,
    title       VARCHAR(200)    NOT NULL,
    description TEXT,
    price       DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    location    VARCHAR(200),
    schedule    VARCHAR(200),
    category    VARCHAR(100)    NOT NULL DEFAULT 'Otros',
    image_url   VARCHAR(500),
    created_at  TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP       NOT NULL DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_market_products_category ON market_products (category);
CREATE INDEX IF NOT EXISTS idx_market_products_student  ON market_products (student_id);
CREATE INDEX IF NOT EXISTS idx_market_products_created  ON market_products (created_at DESC);

-- Trigger para auto-actualizar updated_at
DROP TRIGGER IF EXISTS trg_market_products_updated_at ON market_products;
CREATE TRIGGER trg_market_products_updated_at
    BEFORE UPDATE ON market_products
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();
