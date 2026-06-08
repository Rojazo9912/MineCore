'use client';

import { useState } from 'react';
import Link from 'next/link';

const kpis = [
  { label: 'Equipos Operativos', value: '14', unit: '/18', delta: '−1', deltaType: 'negative', color: 'green', icon: '🚜' },
  { label: 'En Mantenimiento', value: '3', unit: '', delta: '+1', deltaType: 'negative', color: 'amber', icon: '🔧' },
  { label: 'Horas Detención Hoy', value: '12.5', unit: 'h', delta: '+2.5h', deltaType: 'negative', color: 'red', icon: '⏱️' },
  { label: 'Checklists Pendientes', value: '2', unit: '', delta: '−5', deltaType: 'positive', color: 'blue', icon: '🦺' },
];

const fleet = [
  { id: '1', code: 'JUM-01', name: 'Jumbo Boomer 282', type: 'jumbo', icon: '🚜', status: 'operativo', operator: 'R. Mamani', hours: 6.5, utilization: 85 },
  { id: '2', code: 'SCO-03', name: 'Scooptram ST14', type: 'scoop', icon: '🔧', status: 'operativo', operator: 'C. López', hours: 7.2, utilization: 95 },
  { id: '3', code: 'CAM-05', name: 'Camión AD30', type: 'camion', icon: '🚛', status: 'mantenimiento', operator: '—', hours: 0, utilization: 0 },
  { id: '4', code: 'JUM-02', name: 'Jumbo Boomer S2', type: 'jumbo', icon: '🚜', status: 'detenido', operator: 'M. Quispe', hours: 2.1, utilization: 30 },
  { id: '5', code: 'SCO-01', name: 'Scooptram ST10', type: 'scoop', icon: '🔧', status: 'operativo', operator: 'H. Torres', hours: 5.8, utilization: 75 },
  { id: '6', code: 'CAM-02', name: 'Camión AD45', type: 'camion', icon: '🚛', status: 'standby', operator: 'J. Condori', hours: 1.0, utilization: 15 },
];

const downtimes = [
  { id: '1', equipment: 'JUM-02', reason: 'Falla Hidráulica', category: 'mecanico', start: '10:30', duration: '2h 15m' },
  { id: '2', equipment: 'CAM-05', reason: 'Mantenimiento Preventivo', category: 'mecanico', start: '08:00', duration: 'Turno completo' },
  { id: '3', equipment: 'SCO-01', reason: 'Espera de Voladura', category: 'operacional', start: '14:00', duration: '45m' },
];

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

export default function MaquinariaPage() {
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
              {kpi.deltaType === 'positive' ? '↑' : '↓'} {kpi.delta}
            </div>
            <div className="kpi-icon" aria-hidden="true">{kpi.icon}</div>
          </div>
        ))}
      </div>

      <h2 className="text-lg font-bold mb-4 mt-8">Flota Activa (Turno)</h2>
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
              <span className={`badge ${statusStyles[eq.status]}`}>{eq.status.toUpperCase()}</span>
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

      <div className="card">
        <div className="card-header">
          <span className="card-title">Tiempos Muertos del Turno</span>
        </div>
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
                    <span className={`badge ${categoryStyles[dt.category]}`}>{dt.category}</span>
                  </td>
                  <td className="font-mono">{dt.start}</td>
                  <td className="font-mono text-amber">{dt.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
