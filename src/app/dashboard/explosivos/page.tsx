import { createClient } from '@/lib/supabase/server';

const statusStyles: Record<string, string> = {
  aprobado: 'active',
  enviado: 'info',
  borrador: 'warning',
  alerta: 'danger',
};

type ExplosiveRecord = {
  id: string;
  product: string;
  requested: number;
  used: number;
  returned: number;
  lost: number;
  front: string;
  operator: string;
  lot: string;
  status: string;
};

export default async function ExplosivosPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('explosive_records')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[Explosivos] Supabase error:', error.message);
  }

  const records: ExplosiveRecord[] = (data ?? []).map((r) => {
    const requested = Number(r.quantity_requested) || 0;
    const used = Number(r.quantity_used) || 0;
    const returned = Number(r.quantity_returned) || 0;
    const lost = Math.max(0, requested - used - returned);
    return {
      id: String(r.id),
      product: String(r.product_name ?? '—'),
      requested,
      used,
      returned,
      lost,
      front: String(r.front_name ?? r.front_id ?? '—'),
      operator: String(r.operator_name ?? r.reported_by ?? '—'),
      lot: String(r.lot_number ?? '—'),
      status: String(r.status ?? 'borrador'),
    };
  });

  // Dynamic KPI computation
  const totalUsed = records.reduce((s, r) => s + r.used, 0);
  const totalRequested = records.reduce((s, r) => s + r.requested, 0);
  const totalLost = records.reduce((s, r) => s + r.lost, 0);
  const mermaPercent = totalRequested > 0
    ? ((totalLost / totalRequested) * 100).toFixed(1)
    : '0.0';
  const retornos = records.filter(r => r.returned > 0).length;

  const alertaRecord = records.find(
    r => r.requested > 0 && r.lost / r.requested > 0.02
  );

  // Aggregate by product for the bar chart
  const productMap: Record<string, { used: number }> = {};
  for (const r of records) {
    if (!productMap[r.product]) productMap[r.product] = { used: 0 };
    productMap[r.product].used += r.used;
  }
  const productTotals = Object.entries(productMap).map(([name, v]) => ({
    name,
    used: v.used,
    budget: Math.round(v.used * 1.2), // fallback: budget shown as 120% of usage
  }));

  const kpis = [
    {
      label: 'Total Usado Hoy',
      value: totalUsed.toLocaleString('es-PE'),
      unit: 'kg',
      deltaType: 'neutral' as const,
      color: 'amber',
      icon: '💥',
    },
    {
      label: 'Merma del Turno',
      value: mermaPercent,
      unit: '%',
      deltaType: Number(mermaPercent) === 0 ? ('positive' as const) : ('negative' as const),
      color: Number(mermaPercent) === 0 ? 'green' : 'red',
      icon: '⚖️',
    },
    {
      label: 'Retornos Registrados',
      value: String(retornos),
      unit: 'uds',
      deltaType: 'positive' as const,
      color: 'blue',
      icon: '📦',
    },
    {
      label: 'Registros del Turno',
      value: String(records.length),
      unit: '',
      deltaType: 'positive' as const,
      color: 'green',
      icon: '📋',
    },
  ];

  return (
    <div className="animate-fadein">
      <div className="page-header">
        <div>
          <h1 className="page-title">Control de Explosivos</h1>
          <p className="page-subtitle">Monitoreo de consumo y mermas — Turno Actual</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-sm" id="btn-export-explosives">
            📄 Reporte de Merma
          </button>
          <button className="btn btn-primary btn-sm" id="btn-new-explosive">
            + Registrar Consumo
          </button>
        </div>
      </div>

      {alertaRecord && (
        <div className="alert danger mb-6" role="alert">
          <span>🚨</span>
          <div>
            <strong>Alerta de Merma:</strong> El frente {alertaRecord.front} registra una pérdida de{' '}
            {alertaRecord.lost} en {alertaRecord.product}. Requiere verificación inmediata.
          </div>
        </div>
      )}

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
        <div className="card">
          <div className="card-header">
            <span className="card-title">Consumo por Tipo</span>
          </div>
          {productTotals.length === 0 ? (
            <p className="text-sm text-muted text-center p-4">Sin datos de consumo</p>
          ) : (
            <div className="flex-col gap-4">
              {productTotals.map((type, idx) => {
                const percentage = Math.min(100, type.budget > 0 ? (type.used / type.budget) * 100 : 0);
                return (
                  <div key={idx}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{type.name}</span>
                      <span className="font-mono text-xs">{type.used.toLocaleString('es-PE')} uds/kg</span>
                    </div>
                    <div className="progress-bar" style={{ height: '8px' }}>
                      <div
                        className="progress-fill"
                        style={{ width: `${percentage}%`, backgroundColor: 'var(--brand-primary)' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card bg-subtle border-none" style={{ background: 'var(--bg-subtle)' }}>
          <div className="card-header">
            <span className="card-title text-primary">Protocolo de Control</span>
          </div>
          <p className="text-sm text-secondary mb-4">
            Todo excedente de explosivo debe ser devuelto al polvorín principal antes de finalizar el turno.
            Las diferencias mayores al 2% entre lo solicitado, usado y retornado se marcan como merma y requieren
            justificación del jefe de frente.
          </p>
          <ul className="text-sm text-muted flex-col gap-2">
            <li>✓ Verificación cruzada activada</li>
            <li>✓ Firmas digitales requeridas para despachos</li>
            <li>✓ Alertas configuradas para desvíos &gt; 2%</li>
          </ul>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Registros del Turno</span>
        </div>
        {records.length === 0 ? (
          <div className="p-12 text-center text-muted">
            <div className="text-4xl mb-4">💥</div>
            <p className="text-sm">No hay registros de explosivos para este turno.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Producto (Lote)</th>
                  <th>Frente / Operador</th>
                  <th>Solicitado</th>
                  <th>Usado</th>
                  <th>Devuelto</th>
                  <th>Merma</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div className="font-semibold">{r.product}</div>
                      <div className="text-xs text-muted">Lote: {r.lot}</div>
                    </td>
                    <td>
                      <div className="text-sm">{r.front}</div>
                      <div className="text-xs text-muted">{r.operator}</div>
                    </td>
                    <td className="font-mono text-sm">{r.requested}</td>
                    <td className="font-mono text-sm text-amber">{r.used}</td>
                    <td className="font-mono text-sm text-green">{r.returned}</td>
                    <td className={`font-mono text-sm font-bold ${r.lost > 0 ? 'text-red' : 'text-muted'}`}>
                      {r.lost}
                    </td>
                    <td>
                      <span className={`badge ${statusStyles[r.status] ?? 'warning'}`}>{r.status.toUpperCase()}</span>
                    </td>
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
