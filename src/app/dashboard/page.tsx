'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

// ============================================================
// DEMO DATA
// ============================================================

const kpis = [
  {
    id: 'avance-total',
    label: 'Avance del Día',
    value: '47.3',
    unit: 'm',
    delta: '+12%',
    deltaType: 'positive' as const,
    icon: '📏',
    color: 'green',
    detail: 'Meta: 42 m/día',
  },
  {
    id: 'frentes-activos',
    label: 'Frentes Activos',
    value: '8',
    unit: '/12',
    delta: '−2',
    deltaType: 'negative' as const,
    icon: '⛏️',
    color: 'amber',
    detail: '2 detenidos, 2 sin reporte',
  },
  {
    id: 'explosivos-uso',
    label: 'Explosivos Usados',
    value: '284',
    unit: 'kg',
    delta: '−3%',
    deltaType: 'positive' as const,
    icon: '💥',
    color: 'blue',
    detail: 'Presupuesto: 295 kg/turno',
  },
  {
    id: 'equipos-operativos',
    label: 'Equipos Operativos',
    value: '14',
    unit: '/17',
    delta: '−1',
    deltaType: 'negative' as const,
    icon: '🚜',
    color: 'violet',
    detail: '3 en mantenimiento',
  },
  {
    id: 'checklist-hse',
    label: 'Checklists HSE',
    value: '92',
    unit: '%',
    delta: '+4%',
    deltaType: 'positive' as const,
    icon: '🦺',
    color: 'green',
    detail: '11/12 aprobados hoy',
  },
  {
    id: 'combustible-dia',
    label: 'Combustible Hoy',
    value: '1,840',
    unit: 'L',
    delta: '+8%',
    deltaType: 'negative' as const,
    icon: '⛽',
    color: 'amber',
    detail: 'Presupuesto: 1,700 L/día',
  },
];

const fallbackFrentes = [
  { id: 'f1', name: 'NV-300 Norte', code: 'N3-01', advance: 5.2, target: 4.0, status: 'active', operator: 'R. Mamani', reportStatus: 'aprobado' },
];

const alertas = [
  { id: 'a1', severity: 'danger', title: 'NV-250 Este — Sin Reporte', time: 'hace 3h 20min', icon: '🚨' },
  { id: 'a2', severity: 'warning', title: 'Jumbo JMN-03 — Falla hidráulica', time: 'hace 1h 45min', icon: '⚠️' },
  { id: 'a3', severity: 'danger', title: 'Combustible sobre presupuesto +8%', time: 'hace 45min', icon: '⛽' },
  { id: 'a4', severity: 'warning', title: 'Checklist pendiente — Scoop SC-02', time: 'hace 20min', icon: '🦺' },
];

const predictiveInsights = [
  { icon: '📈', text: 'Al ritmo actual, el frente Rampa Ppal superará la meta mensual en 3 días', type: 'positive' },
  { icon: '⚠️', text: 'NV-300 Sur lleva 2 turnos consecutivos bajo meta — verificar disponibilidad de Jumbo', type: 'warning' },
  { icon: '🔴', text: 'Consumo de ANFO 3% sobre promedio en los últimos 4 turnos — posible merma', type: 'danger' },
];

// ============================================================
// MAP DEMO DATA
// ============================================================

const mapZones = [
  { id: 'z1', label: 'NV-300 N', frontId: 'f1', status: 'active',  points: '15,20 35,20 35,35 15,35' },
  { id: 'z2', label: 'NV-300 S', frontId: 'f2', status: 'warning', points: '40,20 60,20 60,35 40,35' },
  { id: 'z3', label: 'Rampa',    frontId: 'f3', status: 'active',  points: '65,15 80,15 80,60 65,60' },
  { id: 'z4', label: 'NV-250',   frontId: 'f4', status: 'danger',  points: '15,50 35,50 35,65 15,65' },
  { id: 'z5', label: 'Gal. A',   frontId: 'f5', status: 'warning', points: '38,50 58,50 58,65 38,65' },
  { id: 'z6', label: 'Sub 2',    frontId: 'f6', status: 'active',  points: '15,75 35,75 35,88 15,88' },
];

const statusColors: Record<string, string> = {
  active:  'var(--status-active)',
  warning: 'var(--brand-primary)',
  danger:  'var(--status-danger)',
  offline: 'var(--status-offline)',
};

const statusLabels: Record<string, string> = {
  active:  'En avance',
  warning: 'Bajo meta',
  danger:  'Sin reporte',
  offline: 'No programado',
};

const reportLabels: Record<string, { label: string; cls: string }> = {
  aprobado:    { label: 'Aprobado', cls: 'active' },
  enviado:     { label: 'Enviado', cls: 'info' },
  borrador:    { label: 'Borrador', cls: 'warning' },
  sin_reporte: { label: 'Sin reporte', cls: 'danger' },
};

// ============================================================
// COMPONENT
// ============================================================

export default function DashboardOverview() {
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [frentes, setFrentes] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    async function fetchFronts() {
      const { data, error } = await supabase.from('fronts').select('*');
      if (data && data.length > 0) {
        // Map DB frentes to UI format
        const mapped = data.map((f: any, index: number) => ({
          id: f.id,
          name: f.name,
          code: f.code,
          advance: 0, 
          target: f.target_meters_day || 4.0,
          status: f.is_active ? 'active' : 'offline',
          operator: 'Sin asignar',
          reportStatus: 'sin_reporte'
        }));
        setFrentes(mapped);
      } else {
        // Fallback to demo if db is empty or error
        setFrentes(fallbackFrentes);
      }
    }
    fetchFronts();
  }, [supabase]);

  const selectedFront = selectedZone
    ? frentes.find((f) => f.id === mapZones.find((z) => z.id === selectedZone)?.frontId)
    : null;

  return (
    <div className="animate-fadein">
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Overview Operacional</h1>
          <p className="page-subtitle">Turno A — Hoy, {new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="page-actions">
          <button id="btn-exportar-pdf" className="btn btn-secondary btn-sm">
            📄 Exportar PDF
          </button>
          <button id="btn-nuevo-reporte" className="btn btn-primary btn-sm">
            + Nuevo Reporte
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="kpi-grid" role="list" aria-label="KPIs operacionales">
        {kpis.map((kpi) => (
          <div
            key={kpi.id}
            id={`kpi-${kpi.id}`}
            className={`kpi-card ${kpi.color}`}
            role="listitem"
            aria-label={`${kpi.label}: ${kpi.value} ${kpi.unit}`}
          >
            <div className="kpi-label">{kpi.label}</div>
            <div className="kpi-value">
              {kpi.value}
              <span className="kpi-unit">{kpi.unit}</span>
            </div>
            <div className={`kpi-delta ${kpi.deltaType}`}>
              {kpi.deltaType === 'positive' ? '↑' : '↓'} {kpi.delta}
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-1)' }}>
              {kpi.detail}
            </div>
            <div className="kpi-icon" aria-hidden="true">{kpi.icon}</div>
          </div>
        ))}
      </div>

      {/* Predictive Insights */}
      <div className="card mb-6" id="predictive-insights">
        <div className="card-header">
          <span className="card-title">🧠 Inteligencia Predictiva</span>
          <span className="badge info">
            <span className="badge-dot" />
            En tiempo real
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {predictiveInsights.map((insight, i) => (
            <div key={i} className={`alert ${insight.type === 'positive' ? 'success' : insight.type}`} role="note">
              <span>{insight.icon}</span>
              <span>{insight.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mapa + Panel lateral */}
      <div className="grid-map mb-6">
        {/* Mine Map */}
        <div className="card" id="mine-map-section">
          <div className="card-header">
            <span className="card-title">🗺️ Mapa de Zonas — Mina El Sol</span>
            <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
              {Object.entries(statusColors).map(([status, color]) => (
                <span key={status} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '2px', background: color, display: 'inline-block' }} />
                  {statusLabels[status]}
                </span>
              ))}
            </div>
          </div>

          <div className="mine-map-container" style={{ minHeight: '360px' }}>
            {/* Placeholder image — se reemplaza con la imagen real del cliente */}
            <div style={{
              width: '100%',
              paddingBottom: '60%',
              background: 'linear-gradient(135deg, #0d1117 0%, #161b22 50%, #0d1117 100%)',
              position: 'relative',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
            }}>
              {/* Grid pattern que simula el plano de mina */}
              <div style={{
                position: 'absolute', inset: 0,
                backgroundImage: 'linear-gradient(rgba(245,158,11,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.04) 1px, transparent 1px)',
                backgroundSize: '8% 8%',
              }} />

              {/* Túneles simulados */}
              <svg
                viewBox="0 0 100 100"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
                preserveAspectRatio="none"
                aria-label="Plano de la mina"
                role="img"
              >
                {/* Corredores principales */}
                <line x1="25" y1="5" x2="25" y2="95" stroke="rgba(245,158,11,0.12)" strokeWidth="0.5" />
                <line x1="50" y1="5" x2="50" y2="95" stroke="rgba(245,158,11,0.12)" strokeWidth="0.5" />
                <line x1="72" y1="5" x2="72" y2="95" stroke="rgba(245,158,11,0.08)" strokeWidth="2" strokeDasharray="2,2" />
                <line x1="5" y1="27" x2="95" y2="27" stroke="rgba(245,158,11,0.12)" strokeWidth="0.5" />
                <line x1="5" y1="57" x2="95" y2="57" stroke="rgba(245,158,11,0.12)" strokeWidth="0.5" />
                <line x1="5" y1="81" x2="65" y2="81" stroke="rgba(245,158,11,0.12)" strokeWidth="0.5" />

                {/* Etiquetas de niveles */}
                <text x="2" y="25" fill="rgba(245,158,11,0.4)" fontSize="3" fontFamily="var(--font-mono)">NV 300</text>
                <text x="2" y="55" fill="rgba(245,158,11,0.4)" fontSize="3" fontFamily="var(--font-mono)">NV 250</text>
                <text x="2" y="79" fill="rgba(245,158,11,0.4)" fontSize="3" fontFamily="var(--font-mono)">NV 200</text>
                <text x="70" y="10" fill="rgba(245,158,11,0.4)" fontSize="3" fontFamily="var(--font-mono)" transform="rotate(90,70,10)">RAMPA</text>

                {/* ZONAS INTERACTIVAS */}
                {mapZones.map((zone) => {
                  const pts = zone.points.split(' ').map((p) => p.split(',').map(Number));
                  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
                  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
                  const isSelected = selectedZone === zone.id;
                  const color = statusColors[zone.status];

                  return (
                    <g key={zone.id} onClick={() => setSelectedZone(isSelected ? null : zone.id)} style={{ cursor: 'pointer' }}>
                      <polygon
                        points={zone.points}
                        fill={color}
                        fillOpacity={isSelected ? 0.45 : 0.18}
                        stroke={color}
                        strokeWidth={isSelected ? 2 : 1.5}
                        strokeOpacity={isSelected ? 1 : 0.8}
                        style={{ transition: 'all 0.2s' }}
                      />
                      {isSelected && (
                        <polygon
                          points={zone.points}
                          fill="none"
                          stroke={color}
                          strokeWidth={3}
                          strokeOpacity={0.4}
                          style={{ filter: `drop-shadow(0 0 4px ${color})` }}
                        />
                      )}
                      <text
                        x={cx}
                        y={cy + 1}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="white"
                        fontSize="2.8"
                        fontWeight="700"
                        fontFamily="var(--font-sans)"
                        style={{ paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.7)', strokeWidth: '3px' }}
                      >
                        {zone.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Leyenda de turno */}
              <div style={{
                position: 'absolute', bottom: 8, right: 8,
                background: 'rgba(10,12,16,0.85)',
                border: '1px solid var(--bg-border)',
                borderRadius: 'var(--radius-md)',
                padding: '6px 10px',
                fontSize: '10px',
                color: 'var(--text-muted)',
                backdropFilter: 'blur(8px)',
              }}>
                📍 Click en zona para ver detalles
              </div>
            </div>
          </div>

          {/* Instrucción de upload */}
          <div style={{
            marginTop: 'var(--space-3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 'var(--text-xs)',
            color: 'var(--text-muted)',
          }}>
            <span>🖼️ Imagen demo — Admin puede subir PNG/SVG real del plano</span>
            <Link href="/dashboard/admin/mapa-editor" className="btn btn-ghost btn-sm">
              Editar mapa →
            </Link>
          </div>
        </div>

        {/* Panel lateral de zona seleccionada */}
        <div className="card" id="zone-detail-panel">
          <div className="card-header">
            <span className="card-title">
              {selectedFront ? `📍 ${selectedFront.name}` : 'Detalle de Zona'}
            </span>
          </div>

          {selectedFront ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }} className="animate-fadein">
              <div className="flex items-center gap-3">
                <span className={`badge ${selectedFront.status}`}>
                  <span className="badge-dot" />
                  {statusLabels[selectedFront.status]}
                </span>
                <span className={`badge ${reportLabels[selectedFront.reportStatus].cls}`}>
                  {reportLabels[selectedFront.reportStatus].label}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
                <div style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', padding: 'var(--space-3)' }}>
                  <div className="text-xs text-muted mb-1">Código</div>
                  <div className="font-mono font-semibold">{selectedFront.code}</div>
                </div>
                <div style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', padding: 'var(--space-3)' }}>
                  <div className="text-xs text-muted mb-1">Operador</div>
                  <div className="font-semibold text-sm">{selectedFront.operator}</div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-2)' }}>
                  <span className="text-xs text-muted">Avance del turno</span>
                  <span className="font-semibold font-mono">
                    {selectedFront.advance} / {selectedFront.target} m
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className={`progress-fill ${
                      selectedFront.advance >= selectedFront.target ? 'on-target' :
                      selectedFront.advance >= selectedFront.target * 0.7 ? 'below-target' :
                      'below-target'
                    }`}
                    style={{ width: `${Math.min(100, (selectedFront.advance / selectedFront.target) * 100)}%` }}
                  />
                </div>
                <div className="text-xs text-muted" style={{ marginTop: 'var(--space-1)' }}>
                  {Math.round((selectedFront.advance / selectedFront.target) * 100)}% de la meta
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <Link
                  href={`/dashboard/frentes/${selectedFront.id}`}
                  id={`btn-ver-frente-${selectedFront.id}`}
                  className="btn btn-primary btn-sm"
                >
                  Ver reporte completo
                </Link>
                <Link
                  href={`/dashboard/frentes/${selectedFront.id}/nueva-detenciones`}
                  id={`btn-detener-frente-${selectedFront.id}`}
                  className="btn btn-secondary btn-sm"
                >
                  Registrar detención
                </Link>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">🗺️</div>
              <p className="empty-state-title">Selecciona una zona</p>
              <p className="empty-state-desc">
                Haz click sobre cualquier zona del mapa para ver el estado del frente, metros avanzados y el operador asignado.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Frentes Table + Alertas */}
      <div className="grid-2 mb-6">
        {/* Frentes table */}
        <div className="card" id="frentes-resumen">
          <div className="card-header">
            <span className="card-title">⛏️ Estado de Frentes — Turno Actual</span>
            <Link href="/dashboard/frentes" className="btn btn-ghost btn-sm">Ver todos →</Link>
          </div>
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table className="data-table" aria-label="Estado de frentes">
              <thead>
                <tr>
                  <th>Frente</th>
                  <th>Avance</th>
                  <th>Reporte</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {frentes.map((frente) => {
                  const pct = Math.min(100, (frente.advance / frente.target) * 100);
                  const rpt = reportLabels[frente.reportStatus];
                  return (
                    <tr
                      key={frente.id}
                      id={`row-frente-${frente.id}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedZone(mapZones.find((z) => z.frontId === frente.id)?.id ?? null)}
                    >
                      <td>
                        <div className="font-semibold text-sm">{frente.name}</div>
                        <div className="text-xs text-muted">{frente.operator}</div>
                      </td>
                      <td>
                        <div className="font-mono" style={{ fontSize: 'var(--text-sm)' }}>
                          {frente.advance}m
                        </div>
                        <div style={{ width: '80px', marginTop: '4px' }}>
                          <div className="progress-bar" style={{ height: '4px' }}>
                            <div
                              className={`progress-fill ${pct >= 100 ? 'on-target' : 'below-target'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${rpt.cls}`}>{rpt.label}</span>
                      </td>
                      <td>
                        <span className={`badge ${frente.status}`}>
                          <span className="badge-dot" />
                          {statusLabels[frente.status]}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Alertas activas */}
        <div className="card" id="alertas-activas">
          <div className="card-header">
            <span className="card-title">🔔 Alertas Activas</span>
            <span className="badge danger">
              <span className="badge-dot" />
              {alertas.length} activas
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {alertas.map((alerta) => (
              <div
                key={alerta.id}
                id={`alerta-${alerta.id}`}
                className={`alert ${alerta.severity}`}
                role="alert"
                style={{ cursor: 'pointer' }}
              >
                <span>{alerta.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'var(--font-semibold)', fontSize: 'var(--text-sm)' }}>
                    {alerta.title}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', opacity: 0.7, marginTop: '2px' }}>
                    {alerta.time}
                  </div>
                </div>
                <button
                  className="btn btn-ghost btn-sm"
                  aria-label="Marcar como leída"
                  style={{ padding: '2px 6px', fontSize: '16px' }}
                >
                  ✓
                </button>
              </div>
            ))}

            <Link
              href="/dashboard/alertas"
              id="btn-ver-todas-alertas"
              className="btn btn-secondary btn-sm"
              style={{ marginTop: 'var(--space-1)' }}
            >
              Ver historial de alertas →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
