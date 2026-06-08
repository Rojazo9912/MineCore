const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgresql://postgres:MineCore2026@db.sulaztclrpbsfiuatuck.supabase.co:5432/postgres';

async function runMigration() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Conectado a la base de datos de Supabase.');

    const sqlPath = path.join(__dirname, '..', 'supabase', 'schema.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('⏳ Ejecutando schema.sql...');
    await client.query(sql);
    console.log('✅ Esquema y datos iniciales insertados con éxito.');

  } catch (err) {
    console.error('❌ Error ejecutando la migración:', err.message);
    if (err.position) {
      console.error('Posición del error:', err.position);
    }
  } finally {
    await client.end();
  }
}

runMigration();
