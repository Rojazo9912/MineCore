import React from 'react';
import { createClient } from '@/lib/supabase/server';


const statusStyles: Record<string, string> = {
  aprobado: 'active',
  rechazado: 'danger',
  pendiente: 'warning',
};

type ChecklistRow = {
  id: string;
  equipment: string;
  operator: string;
  score: number;
  criticalFails: number;
  time: string;
  status: string;
};

type CriticalFail = {
  id: string;
  equipment: string;
  item: string;
  operator: string;
  time: string;
  photo: boolean;
};

type OperatorRanking = {
  name: string;
  role: string;
  score: number;
};

function formatTime(ts: string | null | undefined): string {
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return String(ts);
  }
}

export default async function HsePage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('checklists')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) console.error('[HSE] Supabase error:', error.message);

  const checklists: ChecklistRow[] = (data ?? []).map((r) => ({
    id: String(r.id),
    equipment: String(r.equipment_name ?? r.equipment_id ?? '—'),
    operator: String(r.operator_name ?? r.operator_id ?? '—'),
    score: Number(r.score) || 0,
    criticalFails: Number(r.critical_fails) || 0,
    time: formatTime(r.created_at ?? r.completed_at),
    status: String(r.status ?? 'pendiente'),
  }));

  // Build critical fails list from checklists with critical_fails > 0
  const criticalFails: CriticalFail[] = checklists
    .filter(c => c.criticalFails > 0)
    .map(c => {
      const raw = (data ?? []).find(r => String(r.id) === c.id);
      const items: Array<{ label?: string; status?: string; isCritical?: boolean }> =
        Array.isArray(raw?.items) ? raw.items : [];
      const failedItem = items.find(i => i.isCritical && i.status === 'fail');
      return {
        id: c.id,
        equipment: c.equipment,
        item: failedItem?.label ?? 'Ítem crítico fallido',
        operator: c.operator,
        time: c.time,
        photo: false,
      };
    });

  // KPI computation
  const approved = checklists.filter(c => c.status === 'aprobado').length;
  const total = checklists.length;
  const scoreHSE = total > 0
    ? Math.round(checklists.reduce((s, c) => s + c.score, 0) / total)
    : 0;
  const totalCritFails = checklists.reduce((s, c) => s + c.criticalFails, 0);

  // Top operators: average score grouped by operator name
  const opMap: Record<string, { scores: number[]; role: string }> = {};
  for (const c of checklists) {
    if (c.status === 'pendiente') continue;
    if (!opMap[c.operator]) opMap[c.operator] = { scores: [], role: 'Operador' };
    opMap[c.operator].scores.push(c.score);
  }
  const ranking: OperatorRanking[] = Object.entries(opMap)
    .map(([name, v]) => ({
      name,
      role: v.role,
      score: Math.round(v.scores.reduce((s, x) => s + x, 0) / v.scores.length),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const kpis = [
    { label: 'Score HSE Turno', value: `${scoreHSE}`, unit: '%', color: scoreHSE >= 90 ? 'green' : 'amber', icon: '🛡️', deltaType: scoreHSE >= 90 ? 'positive' as const : 'negative' as const },
    { label: 'Checklists Aprobados', value: String(approved), unit: `/${total}`, color: 'blue', icon: '✅', deltaType: 'positive' as const },
    { label: 'Ítems Críticos Fallidos', value: String(totalCritFails), unit: '', color: 'amber', icon: '⚠️', deltaType: totalCritFails > 0 ? 'negative' as const : 'positive' as const },
    { label: 'Incidentes', value: '0', unit: '', color: 'red', icon: '🚨', deltaType: 'positive' as const },
  ];

  return (
    <div className="animate-fadein">
      <div className="page-header">
        <div>
          <h1 className="page-title">Seguridad HSE</h1>
          <p className="page-subtitle">Health, Safety and Environment — Turno Actual</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-sm" id="btn-export-hse">
            📄 Exportar Matriz HSE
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

      <div className="grid-3 mb-6">
        {/* Score meter */}
        <div className="card flex-col items-center justify-center gap-4">
          <div className="card-header w-full">
            <span className="card-title">Score HSE del Turno</span>
          </div>
          <div
            className="w-32 h-32 rounded-full flex items-center justify-center border-8 border-solid"
            style={{
              borderColor: scoreHSE >= 90 ? 'var(--status-active)' : scoreHSE >= 70 ? 'var(--brand-primary)' : 'var(--status-danger)',
            }}
          >
            <span className={`text-3xl font-bold ${scoreHSE >= 90 ? 'text-green' : scoreHSE >= 70 ? 'text-amber' : 'text-red'}`}>
              {total > 0 ? `${scoreHSE}%` : '—'}
            </span>
          </div>
          <p className="text-xs text-muted text-center">
            {total === 0 ? 'Sin datos del turno' : `${approved} de ${total} aprobados`}
          </p>
        </div>

        {/* Critical fails */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div className="card-header">
            <span className="card-title text-red">🚨 Ítems Críticos Fallidos Hoy</span>
          </div>
          {criticalFails.length > 0 ? (
            <div className="flex-col gap-3">
              {criticalFails.map((fail) => (
                <div
                  key={fail.id}
                  className="flex items-center justify-between p-3 bg-danger rounded-lg border border-solid"
                  style={{ borderColor: 'rgba(239, 68, 68, 0.3)' }}
                >
                  <div className="flex gap-4 items-center">
                    <span className="text-2xl">🚜</span>
                    <div>
                      <div className="font-bold text-red">{fail.equipment}</div>
                      <div className="text-sm font-semibold">{fail.item}</div>
                      <div className="text-xs opacity-80">{fail.operator} • {fail.time}</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {fail.photo && (
                      <button className="btn btn-secondary btn-sm" title="Ver foto de evidencia">📷 Foto</button>
                    )}
                    <button className="btn btn-danger btn-sm">Bloquear Equipo</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-muted p-4">No hay fallas críticas registradas hoy.</div>
          )}
        </div>
      </div>

      <div className="grid-map mb-6">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Checklists Pre-Uso de Maquinaria</span>
          </div>
          {checklists.length === 0 ? (
            <div className="empty-state-premium">
              <div className="esp-icon-wrapper" style={{ '--esp-color': 'var(--status-active)' } as React.CSSProperties}>
                <span className="esp-icon">✅</span>
                <div className="esp-ring"></div>
              </div>
              <h3 className="esp-title">Sin checklists registrados</h3>
              <p className="esp-desc">
                Los operadores de campo aún no han enviado inspección pre-uso desde la App. 
                Los registros aparecerán aquí en tiempo real tras la sincronización.
              </p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Equipo</th>
                    <th>Operador</th>
                    <th>Hora</th>
                    <th>Score</th>
                    <th>Críticos Fallidos</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {checklists.map((chk) => (
                    <tr key={chk.id}>
                      <td className="font-semibold">{chk.equipment}</td>
                      <td>{chk.operator}</td>
                      <td className="font-mono text-sm">{chk.time}</td>
                      <td>
                        {chk.status === 'pendiente' ? '—' : (
                          <div className="flex items-center gap-2">
                            <span className={`font-mono text-sm ${chk.score >= 90 ? 'text-green' : 'text-red'}`}>{chk.score}%</span>
                            <div className="progress-bar w-full" style={{ width: '40px' }}>
                              <div className={`progress-fill ${chk.score >= 90 ? 'on-target' : 'over-target'}`} style={{ width: `${chk.score}%` }} />
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="font-mono text-center">
                        {chk.criticalFails > 0 ? (
                          <span className="badge danger">{chk.criticalFails}</span>
                        ) : chk.status === 'pendiente' ? '—' : '0'}
                      </td>
                      <td>
                        <span className={`badge ${statusStyles[chk.status] ?? 'warning'}`}>{chk.status.toUpperCase()}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">🏆 Top Operadores HSE</span>
          </div>
          {ranking.length === 0 ? (
            <div className="p-6 text-center text-muted text-sm">Sin datos suficientes</div>
          ) : (
            <div className="flex-col gap-4">
              {ranking.map((op, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="text-xl font-bold text-muted w-6 text-center">#{idx + 1}</div>
                  <div className="w-10 h-10 rounded-full bg-elevated flex items-center justify-center font-bold text-sm border border-solid border-border text-primary">
                    {op.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm">{op.name}</div>
                    <div className="text-xs text-muted">{op.role}</div>
                  </div>
                  <div className="font-mono text-green font-bold">{op.score}%</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
