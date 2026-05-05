const { Pool } = require('pg');
const dotenv = require('dotenv');
const fs = require('fs');

dotenv.config({ path: 'src/.env' });
if (!process.env.DATABASE_URL && fs.existsSync('.env')) {
  dotenv.config({ path: '.env' });
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/uni_social',
});

async function run() {
  try {
    const alterStudents = `
      ALTER TABLE students ADD COLUMN IF NOT EXISTS penalty_until TIMESTAMP DEFAULT NULL;
    `;
    await pool.query(alterStudents);

    const createReports = `
      CREATE TABLE IF NOT EXISTS system_reports (
        id SERIAL PRIMARY KEY,
        reporter_id INT REFERENCES students(id) ON DELETE CASCADE,
        reported_student_id INT REFERENCES students(id) ON DELETE CASCADE,
        target_type VARCHAR(50) NOT NULL, -- 'general_post', 'market_post', 'community_post', 'user'
        target_id INT NOT NULL,
        community_id INT REFERENCES communities(id) ON DELETE CASCADE, -- null if not community
        subject VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        evidence_image VARCHAR(255),
        status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'penalized', 'dismissed'
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await pool.query(createReports);
    
    console.log("Reports DB Patch applied successfully.");
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}
run();
