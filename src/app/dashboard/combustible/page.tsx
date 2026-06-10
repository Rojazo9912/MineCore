import { createClient } from '@/lib/supabase/server';

type FuelRecord = {
  id: string;
  equipment: string;
  operator: string;
  liters: number;
  hours: number;
  date: string;
  notes: string;
};

function formatTime(ts: string | null | undefined): string {
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleDateString('es-PE', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch { return String(ts); }
}

export default async function CombustiblePage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('fuel_records')
    .select('*, equipment(code, name), profiles(full_name)')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) console.error('[Combustible] Supabase error:', error.message);

  const records: FuelRecord[] = (data ?? []).map((r) => ({
    id: String(r.id),
    equipment: (r.equipment as { code?: string; name?: string } | null)?.code
      ?? String(r.equipment_id ?? '—'),
    operator: (r.profiles as { full_name?: string } | null)?.full_name
      ?? String(r.recorded_by ?? '—'),
    liters: Number(r.liters_dispensed) || 0,
    hours: Number(r.hours_meter) || 0,
    date: formatTime(r.created_at),
    notes: String(r.notes ?? ''),
  }));

  const totalLiters = records.reduce((s, r) => s + r.liters, 0);
  const budget = 1700; // L/día (configurable en el futuro)
  const budgetPct = budget > 0 ? Math.min(100, (totalLiters / budget) * 100).toFixed(0) : '0';
  const equipCount = new Set(records.map(r => r.equipment)).size;

  // Aggregate by equipment
  const eqMap: Record<string, number> = {};
  for (const r of records) {
    eqMap[r.equipment] = (eqMap[r.equipment] ?? 0) + r.liters;
  }
  const eqTotals = Object.entries(eqMap).sort((a, b) => b[1] - a[1]);

  const kpis = [
    { label: 'Total Despachado', value: totalLiters.toLocaleString('es-PE'), unit: 'L', color: 'amber', icon: '⛽', deltaType: 'neutral' as const },
    { label: 'Presupuesto Día', value: budget.toLocaleString('es-PE'), unit: 'L', color: 'blue', icon: '📊', deltaType: 'positive' as const },
    { label: 'Consumo vs Meta', value: budgetPct, unit: '%', color: Number(budgetPct) > 100 ? 'red' : 'green', icon: '📈', deltaType: Number(budgetPct) > 100 ? 'negative' as const : 'positive' as const },
    { label: 'Equipos Abastecidos', value: String(equipCount), unit: '', color: 'violet', icon: '🚛', deltaType: 'positive' as const },
  ];

  return (
    <div className="animate-fadein">
      <div className="page-header">
        <div>
          <h1 className="page-title">Control de Combustible</h1>
          <p className="page-subtitle">Despacho de combustible por equipo — Turno Actual</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-sm" id="btn-export-fuel">
            📄 Reporte de Consumo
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
              {kpi.deltaType === 'positive' ? '↑' : kpi.deltaType === 'negative' ? '↓' : '—'}
            </div>
            <div className="kpi-icon" aria-hidden="true">{kpi.icon}</div>
          </div>
        ))}
      </div>

      <div className="grid-2 mb-6">
        {/* Consumo por equipo */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Consumo por Equipo</span>
          </div>
          {eqTotals.length === 0 ? (
            <div className="empty-state-premium">
              <div className="esp-icon-wrapper">
                <span className="esp-icon">⛽</span>
                <div className="esp-ring"></div>
              </div>
              <h3 className="esp-title">Sin registros de combustible</h3>
              <p className="esp-desc">Los operadores aún no han registrado despachos desde la App de campo.</p>
            </div>
          ) : (
            <div className="flex-col gap-4">
              {eqTotals.map(([eq, liters]) => {
                const pct = Math.min(100, (liters / Math.max(...eqTotals.map(e => e[1]))) * 100);
                return (
                  <div key={eq}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-semibold">{eq}</span>
                      <span className="font-mono text-amber">{liters.toLocaleString('es-PE')} L</span>
                    </div>
                    <div className="progress-bar" style={{ height: '8px' }}>
                      <div
                        className="progress-fill"
                        style={{ width: `${pct}%`, background: 'var(--brand-primary)' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Barra vs presupuesto */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Presupuesto del Día</span>
          </div>
          <div className="flex flex-col items-center justify-center gap-4" style={{ minHeight: 180 }}>
            <div
              className="w-36 h-36 rounded-full flex items-center justify-center border-8 border-solid"
              style={{
                borderColor: Number(budgetPct) > 100
                  ? 'var(--status-danger)'
                  : Number(budgetPct) > 80
                  ? 'var(--brand-primary)'
                  : 'var(--status-active)',
              }}
            >
              <span
                className={`text-3xl font-bold ${
                  Number(budgetPct) > 100 ? 'text-red' : Number(budgetPct) > 80 ? 'text-amber' : 'text-green'
                }`}
              >
                {budgetPct}%
              </span>
            </div>
            <p className="text-xs text-muted text-center">
              {totalLiters.toLocaleString('es-PE')} L despachados de {budget.toLocaleString('es-PE')} L presupuesto
            </p>
          </div>
        </div>
      </div>

      {/* Tabla de registros */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Historial de Despachos</span>
          <span className="text-xs text-muted">{records.length} registros</span>
        </div>
        {records.length === 0 ? (
          <div className="empty-state-premium">
            <div className="esp-icon-wrapper">
              <span className="esp-icon">🚛</span>
              <div className="esp-ring"></div>
            </div>
            <h3 className="esp-title">Sin despachos registrados</h3>
            <p className="esp-desc">
              Los despachos aparecerán aquí al sincronizar desde la App de campo.
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Equipo</th>
                  <th>Operador</th>
                  <th>Litros</th>
                  <th>Horómetro</th>
                  <th>Fecha / Hora</th>
                  <th>Notas</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td className="font-bold">{r.equipment}</td>
                    <td className="text-sm">{r.operator}</td>
                    <td className="font-mono text-amber font-bold">{r.liters.toLocaleString('es-PE')} L</td>
                    <td className="font-mono text-sm">{r.hours > 0 ? `${r.hours}h` : '—'}</td>
                    <td className="font-mono text-sm text-muted">{r.date}</td>
                    <td className="text-xs text-muted">{r.notes || '—'}</td>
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
