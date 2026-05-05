with open("src/shared/providers/database.provider.js", "r") as f:
    text = f.read()

reports_patch = """
    // --- DB Patch para Reportes y Penalizaciones ---
    try {
      await client.query(`ALTER TABLE students ADD COLUMN IF NOT EXISTS penalty_until TIMESTAMP DEFAULT NULL;`);
      await client.query(`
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
      `);
      console.log('[Database] Migraciones de Reportes aplicadas.');
    } catch(err) {}
"""

if "system_reports" not in text:
    text = text.replace("console.log('[Database] Migraciones dev-auto aplicadas con éxito.');\n    } catch(err) {\n      console.error('[Database] Warning: Error auto-aplicando migraciones', err);\n    }", "console.log('[Database] Migraciones dev-auto aplicadas con éxito.');\n    } catch(err) {\n      console.error('[Database] Warning: Error auto-aplicando migraciones', err);\n    }\n" + reports_patch)
    with open("src/shared/providers/database.provider.js", "w") as f:
        f.write(text)

