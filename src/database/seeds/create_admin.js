/**
 * Seed: Crea el primer administrador del sistema.
 *
 * Uso:
 *   node src/database/seeds/create_admin.js --email admin@uni.edu --password MiPassword123
 *
 * Flags:
 *   --email     Correo del administrador (requerido)
 *   --password  Contraseña en texto plano (requerido)
 *   --name      Nombre completo (opcional, default: "Administrador")
 */

require('dotenv').config();

const bcrypt  = require('bcryptjs');
const { getPool } = require('../../shared/providers/database.provider');

async function main() {
  const args = process.argv.slice(2);
  const get  = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : null;
  };

  const email    = get('--email');
  const password = get('--password');
  const name     = get('--name') || 'Administrador';

  if (!email || !password) {
    console.error('Uso: node create_admin.js --email <email> --password <password> [--name <nombre>]');
    process.exit(1);
  }

  const pool   = getPool();
  const client = await pool.connect();

  try {
    // Check duplicates
    const { rows } = await client.query(
      'SELECT id FROM admins WHERE email = $1',
      [email]
    );
    if (rows.length > 0) {
      console.error(`Ya existe un administrador con el correo: ${email}`);
      process.exit(1);
    }

    const hash = await bcrypt.hash(password, 12);
    const result = await client.query(
      `INSERT INTO admins (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name, email, hash]
    );

    const admin = result.rows[0];
    console.log('✅ Administrador creado exitosamente:');
    console.log(`   ID:    ${admin.id}`);
    console.log(`   Nombre: ${admin.name}`);
    console.log(`   Email: ${admin.email}`);
  } finally {
    client.release();
    pool.end();
  }
}

main().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
