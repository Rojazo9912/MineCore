'use client';

import { useState } from 'react';
import Link from 'next/link';

const kpis = [
  { label: 'Score HSE Turno', value: '94', unit: '%', delta: '+2%', deltaType: 'positive', color: 'green', icon: '🛡️' },
  { label: 'Checklists Aprobados', value: '11', unit: '/12', delta: '+1', deltaType: 'positive', color: 'blue', icon: '✅' },
  { label: 'Ítems Críticos Fallidos', value: '1', unit: '', delta: '−2', deltaType: 'positive', color: 'amber', icon: '⚠️' },
  { label: 'Incidentes', value: '0', unit: '', delta: '0', deltaType: 'positive', color: 'red', icon: '🚨' },
];

const checklists = [
  { id: '1', equipment: 'JUM-01 (Boomer 282)', operator: 'R. Mamani', score: 100, criticalFails: 0, time: '07:15', status: 'aprobado' },
  { id: '2', equipment: 'SCO-03 (ST14)', operator: 'C. López', score: 95, criticalFails: 0, time: '07:20', status: 'aprobado' },
  { id: '3', equipment: 'CAM-05 (AD30)', operator: 'M. Quispe', score: 70, criticalFails: 1, time: '07:35', status: 'rechazado' },
  { id: '4', equipment: 'JUM-02 (Boomer S2)', operator: 'H. Torres', score: 100, criticalFails: 0, time: '07:40', status: 'aprobado' },
  { id: '5', equipment: 'SCO-01 (ST10)', operator: 'J. Condori', score: 0, criticalFails: 0, time: '—', status: 'pendiente' },
];

const criticalFails = [
  { id: '1', equipment: 'CAM-05', item: 'Frenos de servicio funcionando', operator: 'M. Quispe', time: '07:35', photo: true },
];

const trend = [85, 88, 92, 90, 89, 95, 94];

const ranking = [
  { name: 'R. Mamani', role: 'Operador Jumbo', score: 98 },
  { name: 'H. Torres', role: 'Operador Jumbo', score: 96 },
  { name: 'C. López', role: 'Operador Scoop', score: 92 },
];

const statusStyles: Record<string, string> = {
  aprobado: 'active',
  rechazado: 'danger',
  pendiente: 'warning',
};

export default function HsePage() {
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
              {kpi.deltaType === 'positive' ? '↑' : '↓'} {kpi.delta}
            </div>
            <div className="kpi-icon" aria-hidden="true">{kpi.icon}</div>
          </div>
        ))}
      </div>

      <div className="grid-3 mb-6">
        {/* Trend chart simple */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Score HSE — Últimos 7 Días</span>
          </div>
          <div className="flex items-end gap-2 h-32 mt-4" style={{ borderBottom: '1px solid var(--bg-border)' }}>
            {trend.map((val, idx) => (
              <div key={idx} className="flex-1 flex-col justify-end items-center gap-2 group cursor-pointer">
                <span className="text-xs text-muted opacity-0 group-hover:opacity-100 transition-opacity">{val}%</span>
                <div 
                  style={{ 
                    height: `${val}%`, 
                    width: '100%', 
                    backgroundColor: val >= 90 ? 'var(--status-active)' : val >= 80 ? 'var(--brand-primary)' : 'var(--status-danger)',
                    borderRadius: '4px 4px 0 0',
                    opacity: 0.8
                  }}
                  className="hover:opacity-100 transition-opacity"
                />
                <span className="text-xs text-muted">D-{7-idx}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Critical fails */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div className="card-header">
            <span className="card-title text-red">🚨 Ítems Críticos Fallidos Hoy</span>
          </div>
          {criticalFails.length > 0 ? (
            <div className="flex-col gap-3">
              {criticalFails.map((fail) => (
                <div key={fail.id} className="flex items-center justify-between p-3 bg-danger rounded-lg border border-solid" style={{ borderColor: 'rgba(239, 68, 68, 0.3)' }}>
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
                      <span className={`badge ${statusStyles[chk.status]}`}>{chk.status.toUpperCase()}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">🏆 Top Operadores HSE</span>
          </div>
          <div className="flex-col gap-4">
            {ranking.map((op, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="text-xl font-bold text-muted w-6 text-center">#{idx + 1}</div>
                <div className="w-10 h-10 rounded-full bg-elevated flex items-center justify-center font-bold text-sm border border-solid border-border text-primary">
                  {op.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{op.name}</div>
                  <div className="text-xs text-muted">{op.role}</div>
                </div>
                <div className="font-mono text-green font-bold">{op.score}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
