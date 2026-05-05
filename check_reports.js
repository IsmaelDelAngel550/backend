const { query } = require('./src/config/database');
async function run() {
  try {
    const res = await query('SELECT * FROM system_reports');
    console.log('REPORTS in DB:', res.rows.length);
    console.log(res.rows);
  } catch(e) {
    console.log("Error querying", e);
  }
  process.exit();
}
run();
