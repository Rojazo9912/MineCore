const { Client } = require('pg');

const connectionString = 'postgresql://postgres:MineCore2026@db.sulaztclrpbsfiuatuck.supabase.co:5432/postgres';

async function checkDb() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('Connected to DB. Querying tables...');
    
    const res = await client.query('SELECT * FROM profiles');
    console.log('Profiles count:', res.rows.length);
    console.log('Profiles data:', res.rows);
    
    const res2 = await client.query('SELECT * FROM fronts');
    console.log('Fronts count:', res2.rows.length);
    console.log('Fronts data:', res2.rows);

    const res3 = await client.query('SELECT * FROM shifts');
    console.log('Shifts count:', res3.rows.length);
    console.log('Shifts data:', res3.rows);
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.end();
  }
}

checkDb();
