import { createClient } from '@/lib/supabase/server';

const statusStyles: Record<string, string> = {
  operativo: 'active',
  mantenimiento: 'warning',
  detenido: 'danger',
  standby: 'offline',
};

const categoryStyles: Record<string, string> = {
  mecanico: 'warning',
  operacional: 'info',
  seguridad: 'danger',
};

type Equipment = {
  id: string;
  code: string;
  name: string;
  type: string;
  icon: string;
  status: string;
  operator: string;
  hours: number;
  utilization: number;
};

type Downtime = {
  id: string;
  equipment: string;
  reason: string;
  category: string;
  start: string;
  duration: string;
};

const equipmentIcon: Record<string, string> = {
  jumbo: '🚜',
  scoop: '🔧',
  camion: '🚛',
};

export default async function MaquinariaPage() {
  const supabase = await createClient();

  const [{ data: equipmentData, error: eqError }, { data: downtimeData, error: dtError }] = await Promise.all([
    supabase.from('equipment').select('*').order('code'),
    supabase.from('downtime_records').select('*').order('created_at', { ascending: false }),
  ]);

  if (eqError) console.error('[Maquinaria] equipment error:', eqError.message);
  if (dtError) console.error('[Maquinaria] downtime_records error:', dtError.message);

  const fleet: Equipment[] = (equipmentData ?? []).map((r) => ({
    id: String(r.id),
    code: String(r.code ?? '—'),
    name: String(r.name ?? '—'),
    type: String(r.type ?? ''),
    icon: equipmentIcon[String(r.type ?? '')] ?? '🔩',
    status: String(r.status ?? 'standby'),
    operator: String(r.operator_name ?? r.current_operator ?? '—'),
    hours: Number(r.hours_today ?? r.operating_hours) || 0,
    utilization: Number(r.utilization_pct ?? r.utilization) || 0,
  }));

  const downtimes: Downtime[] = (downtimeData ?? []).map((r) => ({
    id: String(r.id),
    equipment: String(r.equipment_code ?? r.equipment_id ?? '—'),
    reason: String(r.reason ?? r.reason_label ?? '—'),
    category: String(r.category ?? r.reason_code ?? 'operacional'),
    start: String(r.start_time ?? '—'),
    duration: String(r.duration_text ?? (r.duration_minutes ? `${r.duration_minutes}m` : '—')),
  }));

  // Compute KPIs
  const operativo = fleet.filter(e => e.status === 'operativo').length;
  const total = fleet.length;
  const mantenimiento = fleet.filter(e => e.status === 'mantenimiento').length;
  const pendingChecklists = fleet.filter(e => e.status === 'operativo').length; // placeholder

  const kpis = [
    { label: 'Equipos Operativos', value: `${operativo}`, unit: `/${total}`, color: 'green', icon: '🚜', deltaType: 'positive' as const },
    { label: 'En Mantenimiento', value: String(mantenimiento), unit: '', color: 'amber', icon: '🔧', deltaType: mantenimiento > 0 ? 'negative' as const : 'positive' as const },
    { label: 'Tiempos Muertos', value: String(downtimes.length), unit: 'ev.', color: 'red', icon: '⏱️', deltaType: downtimes.length > 0 ? 'negative' as const : 'positive' as const },
    { label: 'Checklists Pendientes', value: String(pendingChecklists), unit: '', color: 'blue', icon: '🦺', deltaType: 'positive' as const },
  ];

  return (
    <div className="animate-fadein">
      <div className="page-header">
        <div>
          <h1 className="page-title">Gestión de Maquinaria</h1>
          <p className="page-subtitle">Disponibilidad de flota y tiempos muertos</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-sm" id="btn-export-fleet">
            📄 Reporte de Disponibilidad
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        {kpis.map((kpi, idx) => (
          <div key={idx} className={`kpi-card ${kpi.color}`}>
            <div className="kpi-label">{kpi.label}</div>
            <div className="kpi-value">
              {kpi.value} <span className="kpi-unit">{kpi.unit}</span>
            </div>
            <div className={`kpi-delta ${kpi.deltaType}`}>
              {kpi.deltaType === 'positive' ? '↑' : '↓'}
            </div>
            <div className="kpi-icon" aria-hidden="true">{kpi.icon}</div>
          </div>
        ))}
      </div>

      <h2 className="text-lg font-bold mb-4 mt-8">Flota Activa (Turno)</h2>
      {fleet.length === 0 ? (
        <div className="empty-state-premium mb-8">
          <div className="esp-icon-wrapper">
            <span className="esp-icon">🚜</span>
            <div className="esp-ring"></div>
          </div>
          <h3 className="esp-title">Sin Equipos Registrados</h3>
          <p className="esp-desc">
            No hay maquinaria registrada en el proyecto actual. Ve a Administración → Equipos para añadir la flota.
          </p>
        </div>
      ) : (
        <div className="grid-3 mb-8">
          {fleet.map((eq) => (
            <div key={eq.id} className="card flex-col gap-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="text-3xl p-2 bg-subtle rounded-lg">{eq.icon}</div>
                  <div>
                    <div className="font-bold">{eq.code}</div>
                    <div className="text-xs text-muted">{eq.name}</div>
                  </div>
                </div>
                <span className={`badge ${statusStyles[eq.status] ?? 'offline'}`}>{eq.status.toUpperCase()}</span>
              </div>

              <div className="flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted">Operador:</span>
                  <span className="font-semibold">{eq.operator}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted">Horas hoy:</span>
                  <span className="font-mono">{eq.hours}h</span>
                </div>
              </div>

              {eq.utilization > 0 && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted">Utilización</span>
                    <span className="font-mono">{eq.utilization}%</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className={`progress-fill ${eq.utilization < 50 && eq.status !== 'mantenimiento' ? 'below-target' : 'on-target'}`}
                      style={{ width: `${eq.utilization}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2 mt-auto pt-4 border-t border-solid" style={{ borderColor: 'var(--bg-border)' }}>
                <button className="btn btn-secondary btn-sm w-full" id={`btn-chk-${eq.id}`}>
                  🦺 Checklist
                </button>
                <button className="btn btn-ghost btn-sm w-full text-red" id={`btn-det-${eq.id}`}>
                  ⏱️ Detener
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <span className="card-title">Tiempos Muertos del Turno</span>
        </div>
        {downtimes.length === 0 ? (
          <div className="empty-state-green p-8 text-center">
            <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-3)' }}>✅</div>
            <div style={{ fontWeight: 'var(--font-semibold)', color: 'var(--status-active)', marginBottom: 'var(--space-1)' }}>Turno sin tiempos muertos</div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Excelente disponibilidad de flota — no se han registrado detenciones.</div>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Equipo</th>
                  <th>Razón</th>
                  <th>Categoría</th>
                  <th>Inicio</th>
                  <th>Duración</th>
                </tr>
              </thead>
              <tbody>
                {downtimes.map((dt) => (
                  <tr key={dt.id}>
                    <td className="font-bold">{dt.equipment}</td>
                    <td>{dt.reason}</td>
                    <td>
                      <span className={`badge ${categoryStyles[dt.category] ?? 'info'}`}>{dt.category}</span>
                    </td>
                    <td className="font-mono">{dt.start}</td>
                    <td className="font-mono text-amber">{dt.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
