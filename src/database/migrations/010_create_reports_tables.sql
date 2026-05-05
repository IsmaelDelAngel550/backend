-- Migration file for reports and penalties

-- 1. Add penalty_until column to students table
ALTER TABLE students ADD COLUMN IF NOT EXISTS penalty_until TIMESTAMP DEFAULT NULL;

-- 2. Create system_reports table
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
