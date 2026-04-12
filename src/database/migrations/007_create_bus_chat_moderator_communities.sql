-- =============================================================
--  Migración 007 – Transporte, Chat, Moderador, Comunidades
--
--  Ejecutar:
--    psql "$DATABASE_URL" -f src/database/migrations/007_create_bus_chat_moderator_communities.sql
-- =============================================================

-- ─── 1. Bus Locations (Transporte Colaborativo) ─────────────────
CREATE TABLE IF NOT EXISTS bus_locations (
    id          SERIAL          PRIMARY KEY,
    student_id  INTEGER         NOT NULL
                REFERENCES students (id) ON DELETE CASCADE,
    latitude    DOUBLE PRECISION NOT NULL,
    longitude   DOUBLE PRECISION NOT NULL,
    icon        VARCHAR(50)     NOT NULL DEFAULT 'bus_red',
    status      VARCHAR(20)     NOT NULL DEFAULT 'active',
    created_at  TIMESTAMP       NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bus_locations_status     ON bus_locations (status);
CREATE INDEX IF NOT EXISTS idx_bus_locations_created    ON bus_locations (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bus_locations_student    ON bus_locations (student_id);

-- ─── 2. Chat Rooms ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS chat_rooms (
    id          SERIAL          PRIMARY KEY,
    student_a_id INTEGER        NOT NULL
                REFERENCES students (id) ON DELETE CASCADE,
    student_b_id INTEGER        NOT NULL
                REFERENCES students (id) ON DELETE CASCADE,
    product_id  INTEGER         REFERENCES market_products (id) ON DELETE SET NULL,
    created_at  TIMESTAMP       NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMP       NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_rooms_student_a ON chat_rooms (student_a_id);
CREATE INDEX IF NOT EXISTS idx_chat_rooms_student_b ON chat_rooms (student_b_id);

-- Unique constraint to prevent duplicate rooms per product pair
CREATE UNIQUE INDEX IF NOT EXISTS idx_chat_rooms_unique_pair
    ON chat_rooms (LEAST(student_a_id, student_b_id), GREATEST(student_a_id, student_b_id), product_id);

DROP TRIGGER IF EXISTS trg_chat_rooms_updated_at ON chat_rooms;
CREATE TRIGGER trg_chat_rooms_updated_at
    BEFORE UPDATE ON chat_rooms
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

-- ─── 3. Chat Messages ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS chat_messages (
    id            SERIAL        PRIMARY KEY,
    chat_room_id  INTEGER       NOT NULL
                  REFERENCES chat_rooms (id) ON DELETE CASCADE,
    sender_id     INTEGER       NOT NULL
                  REFERENCES students (id) ON DELETE CASCADE,
    message       TEXT          NOT NULL,
    referenced_product_id INTEGER REFERENCES market_products (id) ON DELETE SET NULL,
    created_at    TIMESTAMP     NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_room    ON chat_messages (chat_room_id, created_at);
CREATE INDEX IF NOT EXISTS idx_chat_messages_sender  ON chat_messages (sender_id);

-- ─── 4. Moderator Applications ──────────────────────────────────
CREATE TABLE IF NOT EXISTS moderator_applications (
    id            SERIAL        PRIMARY KEY,
    student_id    INTEGER       NOT NULL
                  REFERENCES students (id) ON DELETE CASCADE,
    student_name  VARCHAR(200)  NOT NULL,
    arguments     TEXT          NOT NULL,
    status        VARCHAR(20)   NOT NULL DEFAULT 'pending',
    created_at    TIMESTAMP     NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP     NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mod_apps_status   ON moderator_applications (status);
CREATE INDEX IF NOT EXISTS idx_mod_apps_student  ON moderator_applications (student_id);

DROP TRIGGER IF EXISTS trg_mod_apps_updated_at ON moderator_applications;
CREATE TRIGGER trg_mod_apps_updated_at
    BEFORE UPDATE ON moderator_applications
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

-- ─── 5. Communities ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS communities (
    id              SERIAL        PRIMARY KEY,
    name            VARCHAR(200)  NOT NULL,
    creator_id      INTEGER       NOT NULL
                    REFERENCES students (id) ON DELETE CASCADE,
    category        VARCHAR(100)  NOT NULL DEFAULT 'General',
    members_count   INTEGER       NOT NULL DEFAULT 1,
    cover_image     VARCHAR(500),
    description     TEXT,
    created_at      TIMESTAMP     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP     NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_communities_category ON communities (category);
CREATE INDEX IF NOT EXISTS idx_communities_creator  ON communities (creator_id);

DROP TRIGGER IF EXISTS trg_communities_updated_at ON communities;
CREATE TRIGGER trg_communities_updated_at
    BEFORE UPDATE ON communities
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at();

-- ─── 6. Community Members ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS community_members (
    id            SERIAL        PRIMARY KEY,
    community_id  INTEGER       NOT NULL
                  REFERENCES communities (id) ON DELETE CASCADE,
    student_id    INTEGER       NOT NULL
                  REFERENCES students (id) ON DELETE CASCADE,
    joined_at     TIMESTAMP     NOT NULL DEFAULT NOW(),
    UNIQUE (community_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_comm_members_community ON community_members (community_id);
CREATE INDEX IF NOT EXISTS idx_comm_members_student   ON community_members (student_id);

-- ─── 7. Community Posts ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS community_posts (
    id            SERIAL        PRIMARY KEY,
    community_id  INTEGER       NOT NULL
                  REFERENCES communities (id) ON DELETE CASCADE,
    student_id    INTEGER       NOT NULL
                  REFERENCES students (id) ON DELETE CASCADE,
    content       TEXT          NOT NULL,
    image_url     VARCHAR(500),
    created_at    TIMESTAMP     NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comm_posts_community ON community_posts (community_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comm_posts_student   ON community_posts (student_id);

-- ─── Add role column to students if not exists ──────────────────
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'students' AND column_name = 'role'
    ) THEN
        ALTER TABLE students ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'student';
    END IF;
END $$;
