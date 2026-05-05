const { query } = require('./src/config/database');
async function test() {
  const result = await query("SELECT * FROM system_reports");
  console.log(result.rows);
  process.exit(0);
}
test();
