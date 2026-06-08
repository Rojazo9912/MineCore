const { Client } = require('pg');

const connectionString = 'postgresql://postgres:MineCore2026@db.sulaztclrpbsfiuatuck.supabase.co:5432/postgres';

async function bypassRLS() {
  const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } });
  try {
    await client.connect();
    // Permitir lectura anónima a fronts para la demo
    await client.query(`
      DROP POLICY IF EXISTS "anon_read_fronts" ON fronts;
      CREATE POLICY "anon_read_fronts" ON fronts FOR SELECT USING (true);
    `);
    console.log('✅ Política anónima añadida para fronts.');
  } catch (err) {
    console.error(err);
  } finally {
    await client.end();
  }
}

bypassRLS();
