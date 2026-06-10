const { Client } = require('pg');

const connectionString = 'postgresql://postgres:MineCore2026@db.sulaztclrpbsfiuatuck.supabase.co:5432/postgres';

const projectUuid = '71d5b35c-b169-4c07-88ba-38a6bb5240bf';
const sectorUuid = 'e9e0495f-9f79-4505-88ff-183e8fa204be';
const frontUuid = 'd21e8e4a-bb10-4100-80d5-5d93e6c0c279';
const shiftUuid = '00000000-0000-0000-0000-000000000000';

const operators = [
  { id: 'a123e456-e89b-12d3-a456-426614174001', name: 'R. Mamani', role: 'jefe_frente' },
  { id: 'b123e456-e89b-12d3-a456-426614174002', name: 'C. López', role: 'jefe_frente' },
  { id: 'c123e456-e89b-12d3-a456-426614174003', name: 'M. Quispe', role: 'supervisor' },
  { id: 'd123e456-e89b-12d3-a456-426614174004', name: 'H. Torres', role: 'operador' }
];

async function seedData() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('Connected to DB.');

    // 1. Drop foreign key constraint on profiles.id to avoid auth.users requirement
    console.log('Altering profiles constraint if exists...');
    await client.query(`
      ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;
    `);
    console.log('Constraint dropped/verified.');

    // 2. Insert profiles
    console.log('Inserting profiles...');
    for (const op of operators) {
      await client.query(`
        INSERT INTO profiles (id, full_name, role, is_active)
        VALUES ($1, $2, $3, true)
        ON CONFLICT (id) DO UPDATE
        SET full_name = EXCLUDED.full_name, role = EXCLUDED.role;
      `, [op.id, op.name, op.role]);
    }
    console.log('Profiles inserted.');

    // 3. Insert Project
    console.log('Inserting project...');
    await client.query(`
      INSERT INTO projects (id, name, code, type, is_active)
      VALUES ($1, 'Mina El Sol', 'SOL-01', 'subterranea', true)
      ON CONFLICT (id) DO NOTHING;
    `, [projectUuid]);

    // 4. Insert Sector
    console.log('Inserting sector...');
    await client.query(`
      INSERT INTO sectors (id, project_id, name, code)
      VALUES ($1, $2, 'Nivel 300', 'NV-300')
      ON CONFLICT (id) DO NOTHING;
    `, [sectorUuid, projectUuid]);

    // 5. Insert Fronts
    console.log('Inserting fronts...');
    const fronts = [
      { id: 'd21e8e4a-bb10-4100-80d5-5d93e6c0c279', name: 'NV-300 Norte', code: 'N3-01', target: 4.0 },
      { id: 'd21e8e4a-bb10-4100-80d5-5d93e6c0c280', name: 'NV-300 Sur', code: 'N3-02', target: 4.0 },
      { id: 'd21e8e4a-bb10-4100-80d5-5d93e6c0c281', name: 'Rampa Ppal', code: 'RMP-01', target: 6.0 },
      { id: 'd21e8e4a-bb10-4100-80d5-5d93e6c0c282', name: 'Galería A', code: 'GAL-A', target: 3.5 },
      { id: 'd21e8e4a-bb10-4100-80d5-5d93e6c0c283', name: 'Subnivel 2', code: 'SUB-02', target: 3.0 },
      { id: 'd21e8e4a-bb10-4100-80d5-5d93e6c0c284', name: 'NV-250 Este', code: 'N2-02', target: 4.0 },
    ];
    for (const f of fronts) {
      await client.query(`
        INSERT INTO fronts (id, sector_id, name, code, type, target_meters_day, is_active)
        VALUES ($1, $2, $3, $4, 'avance', $5, true)
        ON CONFLICT (id) DO UPDATE
        SET name = EXCLUDED.name, code = EXCLUDED.code, target_meters_day = EXCLUDED.target_meters_day;
      `, [f.id, sectorUuid, f.name, f.code, f.target]);
    }
    console.log('Fronts inserted.');

    // 6. Insert Shift
    console.log('Inserting default shift...');
    await client.query(`
      INSERT INTO shifts (id, project_id, name, date, start_time, end_time)
      VALUES ($1, $2, 'Turno A', CURRENT_DATE, '07:00:00', '19:00:00')
      ON CONFLICT (id) DO NOTHING;
    `, [shiftUuid, projectUuid]);

    console.log('✅ Seed data inserted successfully!');
  } catch (err) {
    console.error('❌ Error during seeding:', err);
  } finally {
    await client.end();
  }
}

seedData();
