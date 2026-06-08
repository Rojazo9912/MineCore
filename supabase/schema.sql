-- ============================================================
-- ANTIGRAVITY — Supabase Schema
-- Un proyecto Supabase por cliente (aislamiento total)
-- ============================================================

-- Extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE user_role AS ENUM ('super_admin', 'gerente', 'supervisor', 'jefe_frente', 'operador');
CREATE TYPE project_type AS ENUM ('subterranea', 'tajo_abierto');
CREATE TYPE front_type AS ENUM ('avance', 'desarrollo', 'produccion', 'servicio');
CREATE TYPE equipment_status AS ENUM ('operativo', 'mantenimiento', 'detenido', 'standby');
CREATE TYPE report_status AS ENUM ('borrador', 'enviado', 'aprobado', 'rechazado');
CREATE TYPE sync_status AS ENUM ('pendiente', 'sincronizado', 'error');
CREATE TYPE checklist_item_status AS ENUM ('ok', 'falla', 'na');
CREATE TYPE alert_channel AS ENUM ('push', 'email', 'whatsapp');
CREATE TYPE alert_severity AS ENUM ('info', 'warning', 'critica');

-- ============================================================
-- ORGANIZACIÓN (en este DB = el cliente propietario)
-- ============================================================

CREATE TABLE organization (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  slug        TEXT UNIQUE NOT NULL,
  logo_url    TEXT,
  plan        TEXT DEFAULT 'standard',
  settings    JSONB DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- PERFILES DE USUARIO
-- ============================================================

CREATE TABLE profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name     TEXT NOT NULL,
  role          user_role NOT NULL DEFAULT 'operador',
  avatar_url    TEXT,
  pin_hash      TEXT,               -- bcrypt del PIN de 4 dígitos (campo)
  phone         TEXT,               -- para alertas WhatsApp
  is_active     BOOLEAN DEFAULT TRUE,
  last_login    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ESTRUCTURA OPERATIVA
-- ============================================================

CREATE TABLE projects (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  code        TEXT NOT NULL,
  type        project_type NOT NULL,
  location    TEXT,
  description TEXT,
  is_active   BOOLEAN DEFAULT TRUE,
  created_by  UUID REFERENCES profiles(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE sectors (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  code        TEXT NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE fronts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sector_id   UUID NOT NULL REFERENCES sectors(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  code        TEXT NOT NULL,
  type        front_type NOT NULL DEFAULT 'avance',
  target_meters_day NUMERIC(8,2) DEFAULT 0,  -- meta de metros/día
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MAPA DE ZONAS (imagen + zonas superpuestas)
-- ============================================================

CREATE TABLE mine_maps (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  image_url   TEXT NOT NULL,         -- PNG/SVG subido a Supabase Storage
  image_width  INT,
  image_height INT,
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE map_zones (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  map_id      UUID NOT NULL REFERENCES mine_maps(id) ON DELETE CASCADE,
  front_id    UUID REFERENCES fronts(id),  -- zona vinculada a un frente (opcional)
  label       TEXT NOT NULL,
  -- Polígono definido como array de puntos {x, y} en porcentaje de la imagen
  polygon     JSONB NOT NULL DEFAULT '[]',
  color       TEXT DEFAULT '#64748b',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- EQUIPOS / MAQUINARIA
-- ============================================================

CREATE TABLE equipment (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id    UUID REFERENCES projects(id),
  code          TEXT NOT NULL,
  name          TEXT NOT NULL,
  type          TEXT NOT NULL,       -- jumbo, scoop, camion, etc.
  brand         TEXT,
  model         TEXT,
  year          INT,
  status        equipment_status DEFAULT 'operativo',
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TURNOS Y ASIGNACIONES
-- ============================================================

CREATE TABLE shifts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id  UUID NOT NULL REFERENCES projects(id),
  name        TEXT NOT NULL,         -- Turno A, Turno B, Turno Noche
  date        DATE NOT NULL,
  start_time  TIME NOT NULL,
  end_time    TIME NOT NULL,
  supervisor_id UUID REFERENCES profiles(id),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE shift_assignments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shift_id    UUID NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES profiles(id),
  front_id    UUID REFERENCES fronts(id),
  role        user_role NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- REPORTES DE FRENTE (core del sistema)
-- ============================================================

CREATE TABLE front_reports (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  front_id          UUID NOT NULL REFERENCES fronts(id),
  shift_id          UUID NOT NULL REFERENCES shifts(id),
  reported_by       UUID NOT NULL REFERENCES profiles(id),
  approved_by       UUID REFERENCES profiles(id),

  date              DATE NOT NULL,
  status            report_status DEFAULT 'borrador',

  -- Avance
  advance_meters    NUMERIC(8,2) DEFAULT 0,
  total_holes       INT DEFAULT 0,
  charged_holes     INT DEFAULT 0,
  blast_count       INT DEFAULT 0,

  -- Firma digital
  signature_data    TEXT,            -- base64 del trazo de firma
  signature_date    TIMESTAMPTZ,
  approval_data     TEXT,            -- firma del supervisor
  approval_date     TIMESTAMPTZ,

  -- Login evidencia (campo)
  login_selfie_url  TEXT,            -- foto del jefe al hacer login en el turno

  observations      TEXT,

  -- Sync offline
  sync_status       sync_status DEFAULT 'pendiente',
  local_id          TEXT,            -- ID generado en IndexedDB (para deduplicación)

  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CONSUMO DE EXPLOSIVOS
-- ============================================================

CREATE TABLE explosive_catalog (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  unit        TEXT NOT NULL,          -- kg, unidad, rollo
  unit_cost   NUMERIC(12,4),
  is_active   BOOLEAN DEFAULT TRUE
);

CREATE TABLE explosive_records (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  report_id           UUID REFERENCES front_reports(id) ON DELETE CASCADE,
  shift_id            UUID NOT NULL REFERENCES shifts(id),
  front_id            UUID NOT NULL REFERENCES fronts(id),
  recorded_by         UUID NOT NULL REFERENCES profiles(id),

  explosive_id        UUID REFERENCES explosive_catalog(id),
  product_name        TEXT NOT NULL,   -- desnormalizado para offline
  unit                TEXT NOT NULL,
  lot_number          TEXT,

  quantity_requested  NUMERIC(10,3) NOT NULL,
  quantity_used       NUMERIC(10,3) NOT NULL,
  quantity_returned   NUMERIC(10,3) DEFAULT 0,
  quantity_lost       NUMERIC(10,3) GENERATED ALWAYS AS
                        (quantity_requested - quantity_used - quantity_returned) STORED,

  verified_by         UUID REFERENCES profiles(id),
  notes               TEXT,

  sync_status         sync_status DEFAULT 'pendiente',
  local_id            TEXT,
  created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CONTROL DE COMBUSTIBLE
-- ============================================================

CREATE TABLE fuel_records (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shift_id        UUID NOT NULL REFERENCES shifts(id),
  equipment_id    UUID NOT NULL REFERENCES equipment(id),
  recorded_by     UUID NOT NULL REFERENCES profiles(id),

  date            DATE NOT NULL,
  liters_dispensed NUMERIC(10,2) NOT NULL,
  odometer        NUMERIC(12,2),
  hours_meter     NUMERIC(10,2),

  notes           TEXT,
  sync_status     sync_status DEFAULT 'pendiente',
  local_id        TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- CHECKLIST PRE-USO DE MAQUINARIA (HSE)
-- ============================================================

CREATE TABLE checklist_templates (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  equipment_type  TEXT NOT NULL,
  name            TEXT NOT NULL,
  version         INT DEFAULT 1,
  items           JSONB NOT NULL DEFAULT '[]',
  -- items: [{key, label, category, is_critical, required_photo_on_fail}]
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE checklists (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  template_id     UUID NOT NULL REFERENCES checklist_templates(id),
  equipment_id    UUID NOT NULL REFERENCES equipment(id),
  shift_id        UUID NOT NULL REFERENCES shifts(id),
  operator_id     UUID NOT NULL REFERENCES profiles(id),

  date            DATE NOT NULL,
  status          TEXT DEFAULT 'pendiente',  -- pendiente, aprobado, rechazado
  score           NUMERIC(5,2),              -- % de ítems OK
  has_critical_fail BOOLEAN DEFAULT FALSE,

  signature_data  TEXT,
  signed_at       TIMESTAMPTZ,

  sync_status     sync_status DEFAULT 'pendiente',
  local_id        TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE checklist_items (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  checklist_id    UUID NOT NULL REFERENCES checklists(id) ON DELETE CASCADE,
  item_key        TEXT NOT NULL,
  label           TEXT NOT NULL,
  is_critical     BOOLEAN DEFAULT FALSE,
  status          checklist_item_status NOT NULL DEFAULT 'na',
  photo_url       TEXT,              -- subido a Supabase Storage al sincronizar
  photo_local_key TEXT,             -- referencia local en IndexedDB (blob)
  notes           TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TIEMPOS MUERTOS / DETENCIONES
-- ============================================================

CREATE TABLE downtime_reasons (
  id      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code    TEXT NOT NULL UNIQUE,
  label   TEXT NOT NULL,
  category TEXT NOT NULL  -- mecanico, electrico, operacional, externo, seguridad
);

CREATE TABLE downtime_records (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  equipment_id    UUID NOT NULL REFERENCES equipment(id),
  shift_id        UUID NOT NULL REFERENCES shifts(id),
  front_id        UUID REFERENCES fronts(id),
  reported_by     UUID NOT NULL REFERENCES profiles(id),

  reason_id       UUID REFERENCES downtime_reasons(id),
  reason_label    TEXT NOT NULL,    -- desnormalizado para offline
  description     TEXT,

  start_time      TIMESTAMPTZ NOT NULL,
  end_time        TIMESTAMPTZ,
  duration_minutes INT GENERATED ALWAYS AS (
    CASE WHEN end_time IS NOT NULL
    THEN EXTRACT(EPOCH FROM (end_time - start_time))::INT / 60
    ELSE NULL END
  ) STORED,

  sync_status     sync_status DEFAULT 'pendiente',
  local_id        TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ALERTAS Y NOTIFICACIONES
-- ============================================================

CREATE TABLE alert_rules (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  description     TEXT,
  rule_type       TEXT NOT NULL,     -- no_report, explosive_excess, checklist_fail, downtime_excess
  threshold_value NUMERIC,
  threshold_unit  TEXT,              -- hours, percentage, etc.
  severity        alert_severity DEFAULT 'warning',
  channels        alert_channel[] DEFAULT '{push,email}',
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE alert_log (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  rule_id     UUID REFERENCES alert_rules(id),
  title       TEXT NOT NULL,
  body        TEXT NOT NULL,
  severity    alert_severity NOT NULL,
  entity_type TEXT,                  -- front_report, checklist, explosive_record, etc.
  entity_id   UUID,
  sent_to     UUID[],                -- array de user IDs notificados
  channels    alert_channel[],
  sent_at     TIMESTAMPTZ DEFAULT NOW(),
  read_at     TIMESTAMPTZ
);

-- ============================================================
-- METAS POR FRENTE
-- ============================================================

CREATE TABLE front_targets (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  front_id        UUID NOT NULL REFERENCES fronts(id),
  month           DATE NOT NULL,     -- primer día del mes
  target_meters   NUMERIC(10,2) NOT NULL,
  target_blasts   INT,
  created_by      UUID REFERENCES profiles(id),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(front_id, month)
);

-- ============================================================
-- ÍNDICES DE PERFORMANCE
-- ============================================================

CREATE INDEX idx_front_reports_front_date ON front_reports(front_id, date);
CREATE INDEX idx_front_reports_shift ON front_reports(shift_id);
CREATE INDEX idx_front_reports_status ON front_reports(status);
CREATE INDEX idx_explosive_records_shift ON explosive_records(shift_id);
CREATE INDEX idx_checklists_shift ON checklists(shift_id);
CREATE INDEX idx_downtime_records_shift ON downtime_records(shift_id);
CREATE INDEX idx_map_zones_map ON map_zones(map_id);
CREATE INDEX idx_shifts_project_date ON shifts(project_id, date);

-- ============================================================
-- TRIGGERS: updated_at automático
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_front_reports_updated
  BEFORE UPDATE ON front_reports
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects          ENABLE ROW LEVEL SECURITY;
ALTER TABLE sectors           ENABLE ROW LEVEL SECURITY;
ALTER TABLE fronts            ENABLE ROW LEVEL SECURITY;
ALTER TABLE equipment         ENABLE ROW LEVEL SECURITY;
ALTER TABLE shifts            ENABLE ROW LEVEL SECURITY;
ALTER TABLE shift_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE front_reports     ENABLE ROW LEVEL SECURITY;
ALTER TABLE explosive_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE fuel_records      ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklists        ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_items   ENABLE ROW LEVEL SECURITY;
ALTER TABLE downtime_records  ENABLE ROW LEVEL SECURITY;
ALTER TABLE mine_maps         ENABLE ROW LEVEL SECURITY;
ALTER TABLE map_zones         ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_log         ENABLE ROW LEVEL SECURITY;
ALTER TABLE front_targets     ENABLE ROW LEVEL SECURITY;

-- Política base: usuarios autenticados ven todos los datos (ya que el DB
-- es exclusivo del cliente — aislamiento a nivel de proyecto Supabase).
-- Los roles se controlan en la aplicación (Server Actions).

CREATE POLICY "authenticated_read_all" ON profiles
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_read_projects" ON projects
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_read_sectors" ON sectors
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_read_fronts" ON fronts
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_read_equipment" ON equipment
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_read_shifts" ON shifts
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_crud_reports" ON front_reports
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_crud_explosives" ON explosive_records
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_crud_fuel" ON fuel_records
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_crud_checklists" ON checklists
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_crud_checklist_items" ON checklist_items
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_crud_downtime" ON downtime_records
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_read_maps" ON mine_maps
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "authenticated_read_zones" ON map_zones
  FOR SELECT USING (auth.role() = 'authenticated');

-- Admin-only write policies (verificado en la app por rol en profiles)
CREATE POLICY "admin_write_projects" ON projects
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin','gerente'))
  );

CREATE POLICY "admin_write_maps" ON mine_maps
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin','gerente'))
  );

CREATE POLICY "admin_write_zones" ON map_zones
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin','gerente'))
  );

-- ============================================================
-- DATOS SEMILLA (DEMO)
-- ============================================================

-- Razones de tiempo muerto
INSERT INTO downtime_reasons (code, label, category) VALUES
  ('MANT_PREV', 'Mantenimiento Preventivo', 'mecanico'),
  ('MANT_CORR', 'Mantenimiento Correctivo', 'mecanico'),
  ('FALLA_ELEC', 'Falla Eléctrica', 'electrico'),
  ('FALLA_HIDRA', 'Falla Hidráulica', 'mecanico'),
  ('ESPERA_MAT', 'Espera de Materiales', 'operacional'),
  ('ESPERA_EXPL', 'Espera de Explosivos', 'operacional'),
  ('TRONADURA', 'Ventilación Post-Tronadura', 'operacional'),
  ('SEGURIDAD', 'Protocolo de Seguridad', 'seguridad'),
  ('ACCIDENTE', 'Accidente / Incidente', 'seguridad'),
  ('CLIMA', 'Condiciones Climáticas', 'externo'),
  ('SIN_OPERADOR', 'Sin Operador Disponible', 'operacional');

-- Template de checklist para Jumbo
INSERT INTO checklist_templates (equipment_type, name, items) VALUES (
  'jumbo',
  'Checklist Pre-Uso Jumbo',
  '[
    {"key":"frenos","label":"Frenos de servicio funcionando","category":"seguridad","is_critical":true,"required_photo_on_fail":true},
    {"key":"freno_parqueo","label":"Freno de parqueo funcionando","category":"seguridad","is_critical":true,"required_photo_on_fail":true},
    {"key":"luces","label":"Luces delanteras y traseras","category":"operacional","is_critical":false,"required_photo_on_fail":false},
    {"key":"extintor","label":"Extintor cargado y accesible","category":"seguridad","is_critical":true,"required_photo_on_fail":true},
    {"key":"bocina","label":"Bocina funcionando","category":"seguridad","is_critical":false,"required_photo_on_fail":false},
    {"key":"nivel_aceite","label":"Nivel de aceite motor","category":"mecanico","is_critical":false,"required_photo_on_fail":false},
    {"key":"nivel_hidra","label":"Nivel de aceite hidráulico","category":"mecanico","is_critical":false,"required_photo_on_fail":false},
    {"key":"neumaticos","label":"Estado de neumáticos / orugas","category":"mecanico","is_critical":false,"required_photo_on_fail":false},
    {"key":"cinturon","label":"Cinturón de seguridad operativo","category":"seguridad","is_critical":true,"required_photo_on_fail":false},
    {"key":"espejos","label":"Espejos retrovisores","category":"operacional","is_critical":false,"required_photo_on_fail":false},
    {"key":"alarma_retro","label":"Alarma de retroceso","category":"seguridad","is_critical":true,"required_photo_on_fail":false},
    {"key":"kit_emergencia","label":"Kit de emergencia a bordo","category":"seguridad","is_critical":false,"required_photo_on_fail":false}
  ]'
);

-- Template para Scoop/LHD
INSERT INTO checklist_templates (equipment_type, name, items) VALUES (
  'scoop',
  'Checklist Pre-Uso Scoop/LHD',
  '[
    {"key":"frenos","label":"Frenos de servicio funcionando","category":"seguridad","is_critical":true,"required_photo_on_fail":true},
    {"key":"freno_parqueo","label":"Freno de parqueo","category":"seguridad","is_critical":true,"required_photo_on_fail":true},
    {"key":"extintor","label":"Extintor cargado y accesible","category":"seguridad","is_critical":true,"required_photo_on_fail":true},
    {"key":"luces","label":"Luces y señalización","category":"operacional","is_critical":false,"required_photo_on_fail":false},
    {"key":"nivel_aceite","label":"Nivel de aceite motor","category":"mecanico","is_critical":false,"required_photo_on_fail":false},
    {"key":"nivel_hidra","label":"Nivel de aceite hidráulico","category":"mecanico","is_critical":false,"required_photo_on_fail":false},
    {"key":"balde","label":"Estado del balde/cucharon","category":"mecanico","is_critical":false,"required_photo_on_fail":false},
    {"key":"alarma_retro","label":"Alarma de retroceso","category":"seguridad","is_critical":true,"required_photo_on_fail":false},
    {"key":"bocina","label":"Bocina funcionando","category":"seguridad","is_critical":false,"required_photo_on_fail":false},
    {"key":"neumaticos","label":"Estado de neumáticos","category":"mecanico","is_critical":false,"required_photo_on_fail":false}
  ]'
);
