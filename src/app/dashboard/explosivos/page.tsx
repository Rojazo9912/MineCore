'use client';

import { useState } from 'react';
import Link from 'next/link';

// Demo data
const kpis = [
  { label: 'Total Usado Hoy', value: '1,240', unit: 'kg', delta: '+5%', deltaType: 'negative', color: 'amber', icon: '💥' },
  { label: 'Presupuesto Restante', value: '450', unit: 'kg', delta: '−12%', deltaType: 'negative', color: 'red', icon: '📉' },
  { label: 'Merma del Turno', value: '1.2', unit: '%', delta: '−0.5%', deltaType: 'positive', color: 'green', icon: '⚖️' },
  { label: 'Retornos Registrados', value: '4', unit: 'uds', delta: '+1', deltaType: 'positive', color: 'blue', icon: '📦' },
];

const explosiveTypes = [
  { name: 'ANFO', used: 850, budget: 1000, color: 'var(--brand-primary)' },
  { name: 'Emulsión', used: 320, budget: 300, color: 'var(--brand-secondary)' },
  { name: 'Detonadores', used: 120, budget: 150, color: 'var(--status-active)' },
  { name: 'Cordón Detonante', used: 450, budget: 500, color: 'var(--brand-accent)' },
];

const records = [
  { id: '1', product: 'ANFO', requested: 300, used: 295, returned: 0, lost: 5, front: 'NV-300 Norte', operator: 'R. Mamani', lot: 'L-2026-08', status: 'aprobado' },
  { id: '2', product: 'Emulsión', requested: 100, used: 100, returned: 0, lost: 0, front: 'NV-300 Sur', operator: 'C. López', lot: 'E-4421', status: 'aprobado' },
  { id: '3', product: 'Detonadores', requested: 50, used: 48, returned: 2, lost: 0, front: 'Rampa Ppal', operator: 'M. Quispe', lot: 'D-990', status: 'enviado' },
  { id: '4', product: 'ANFO', requested: 200, used: 180, returned: 10, lost: 10, front: 'Galería A', operator: 'H. Torres', lot: 'L-2026-08', status: 'alerta' },
  { id: '5', product: 'Cordón Detonante', requested: 150, used: 145, returned: 0, lost: 5, front: 'Subnivel 2', operator: 'J. Condori', lot: 'C-773', status: 'borrador' },
];

const statusStyles: Record<string, string> = {
  aprobado: 'active',
  enviado: 'info',
  borrador: 'warning',
  alerta: 'danger',
};

export default function ExplosivosPage() {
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

      {/* Alerta de Merma */}
      <div className="alert danger mb-6" role="alert">
        <span>🚨</span>
        <div>
          <strong>Alerta de Merma:</strong> El frente Galería A registra una pérdida de 10 kg de ANFO (5%). Requiere verificación inmediata.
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

      <div className="grid-2 mb-6">
        {/* Gráfico Simple de Barras (CSS) */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Consumo por Tipo vs Presupuesto</span>
          </div>
          <div className="flex-col gap-4">
            {explosiveTypes.map((type, idx) => {
              const percentage = Math.min(100, (type.used / type.budget) * 100);
              const isOverBudget = type.used > type.budget;
              return (
                <div key={idx}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{type.name}</span>
                    <span className="font-mono text-xs">
                      {type.used} / {type.budget} ({Math.round(percentage)}%)
                    </span>
                  </div>
                  <div className="progress-bar" style={{ height: '8px' }}>
                    <div 
                      className="progress-fill" 
                      style={{ 
                        width: `${percentage}%`, 
                        backgroundColor: isOverBudget ? 'var(--status-danger)' : type.color 
                      }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Info panel */}
        <div className="card bg-subtle border-none" style={{ background: 'var(--bg-subtle)' }}>
          <div className="card-header">
            <span className="card-title text-primary">Protocolo de Control</span>
          </div>
          <p className="text-sm text-secondary mb-4">
            Todo excedente de explosivo debe ser devuelto al polvorín principal antes de finalizar el turno. 
            Las diferencias mayores al 2% entre lo solicitado, usado y retornado se marcan como merma y requieren justificación del jefe de frente.
          </p>
          <ul className="text-sm text-muted flex-col gap-2">
            <li>✓ Verificación cruzada activada</li>
            <li>✓ Firmas digitales requeridas para despachos</li>
            <li>✓ Alertas configuradas para desvíos &gt; 5%</li>
          </ul>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Registros del Turno</span>
        </div>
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
                    <span className={`badge ${statusStyles[r.status]}`}>{r.status.toUpperCase()}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
