'use client';

import React, { useState } from 'react';

const reports = [
  { id: 'R-1042', front: 'NV-300 Norte', shift: 'Turno A', date: '08 Jun 2026', operator: 'R. Mamani', advance: 5.2, target: 4.0, status: 'aprobado', signed: true, approvedBy: 'Juan Ríos', holes: 42, charged: 40, explosives: '295 kg ANFO', obs: 'Avance normal, roca tipo II.' },
  { id: 'R-1043', front: 'Rampa Ppal', shift: 'Turno A', date: '08 Jun 2026', operator: 'M. Quispe', advance: 6.8, target: 6.0, status: 'aprobado', signed: true, approvedBy: 'Juan Ríos', holes: 55, charged: 55, explosives: '48 Detonadores', obs: 'Terreno con filtración de agua leve.' },
  { id: 'R-1044', front: 'NV-300 Sur', shift: 'Turno A', date: '08 Jun 2026', operator: 'C. López', advance: 3.1, target: 4.0, status: 'enviado', signed: true, approvedBy: null, holes: 38, charged: 35, explosives: '100 kg Emulsión', obs: 'Demora de 45m por espera de voladura.' },
  { id: 'R-1045', front: 'Galería A', shift: 'Turno A', date: '08 Jun 2026', operator: 'H. Torres', advance: 2.4, target: 3.0, status: 'borrador', signed: false, approvedBy: null, holes: 30, charged: 0, explosives: '—', obs: 'Perforación en curso.' },
  { id: 'R-1038', front: 'NV-250 Este', shift: 'Turno Noche', date: '07 Jun 2026', operator: 'A. Flores', advance: 3.5, target: 3.5, status: 'aprobado', signed: true, approvedBy: 'Carlos Vega', holes: 35, charged: 35, explosives: '210 kg ANFO', obs: 'Sin novedades.' },
  { id: 'R-1039', front: 'Subnivel 2', shift: 'Turno Noche', date: '07 Jun 2026', operator: 'L. Gomez', advance: 4.0, target: 4.0, status: 'aprobado', signed: true, approvedBy: 'Carlos Vega', holes: 40, charged: 40, explosives: '240 kg ANFO', obs: 'Todo en orden.' },
];

const statusStyles: Record<string, string> = {
  aprobado: 'active',
  enviado: 'info',
  borrador: 'warning',
};

export default function ReportesPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="animate-fadein">
      <div className="page-header">
        <div>
          <h1 className="page-title">Historial de Reportes</h1>
          <p className="page-subtitle">Reportes de frente de avance, perforación y voladura</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-sm">📄 Exportar Excel</button>
          <button className="btn btn-primary btn-sm">🖨️ Imprimir Seleccionados</button>
        </div>
      </div>

      <div className="card mb-6 bg-subtle">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="form-group flex-1 min-w-[200px]">
            <label className="form-label text-xs">Fecha</label>
            <select className="form-select form-input text-sm">
              <option>Últimos 7 días</option>
              <option>Hoy</option>
              <option>Ayer</option>
              <option>Este mes</option>
            </select>
          </div>
          <div className="form-group flex-1 min-w-[200px]">
            <label className="form-label text-xs">Frente</label>
            <select className="form-select form-input text-sm">
              <option>Todos los frentes</option>
              <option>NV-300 Norte</option>
              <option>Rampa Ppal</option>
            </select>
          </div>
          <div className="form-group flex-1 min-w-[200px]">
            <label className="form-label text-xs">Estado</label>
            <select className="form-select form-input text-sm">
              <option>Todos</option>
              <option>Aprobados</option>
              <option>Enviados</option>
              <option>Borradores</option>
            </select>
          </div>
          <button className="btn btn-secondary" style={{ height: '42px' }}>🔍 Filtrar</button>
        </div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}><input type="checkbox" /></th>
                <th>ID</th>
                <th>Fecha / Turno</th>
                <th>Frente / Jefe</th>
                <th>Avance</th>
                <th>Firma Digital</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <React.Fragment key={r.id}>
                  <tr 
                    style={{ cursor: 'pointer', backgroundColor: expandedId === r.id ? 'var(--bg-subtle)' : undefined }}
                    onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}
                  >
                    <td onClick={(e) => e.stopPropagation()}><input type="checkbox" /></td>
                    <td className="font-mono text-sm text-muted">{r.id}</td>
                    <td>
                      <div className="text-sm font-semibold">{r.date}</div>
                      <div className="text-xs text-muted">{r.shift}</div>
                    </td>
                    <td>
                      <div className="text-sm font-bold text-primary">{r.front}</div>
                      <div className="text-xs text-muted">{r.operator}</div>
                    </td>
                    <td>
                      <div className="font-mono text-sm">{r.advance}m <span className="text-muted text-xs">/ {r.target}m</span></div>
                    </td>
                    <td>
                      {r.signed ? (
                        <div className="flex items-center gap-1 text-xs text-green font-semibold">
                          <span>✍️</span> Firmado
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-xs text-muted">
                          <span>⏱️</span> Pendiente
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${statusStyles[r.status]}`}>{r.status.toUpperCase()}</span>
                    </td>
                  </tr>
                  
                  {expandedId === r.id && (
                    <tr style={{ backgroundColor: 'var(--bg-subtle)' }}>
                      <td colSpan={7} style={{ padding: 0 }}>
                        <div className="p-6 border-l-4 border-solid animate-fadein" style={{ borderColor: 'var(--brand-primary)', margin: '0 0 16px 16px', backgroundColor: 'var(--bg-elevated)', borderRadius: '0 var(--radius-md) var(--radius-md) 0' }}>
                          <div className="grid-3">
                            <div className="flex-col gap-3">
                              <h4 className="text-sm font-bold text-secondary uppercase tracking-wider mb-2">Métricas de Perforación</h4>
                              <div className="flex justify-between text-sm border-b border-solid pb-1" style={{ borderColor: 'var(--bg-border)' }}>
                                <span className="text-muted">Taladros perforados:</span>
                                <span className="font-mono">{r.holes}</span>
                              </div>
                              <div className="flex justify-between text-sm border-b border-solid pb-1" style={{ borderColor: 'var(--bg-border)' }}>
                                <span className="text-muted">Taladros cargados:</span>
                                <span className="font-mono">{r.charged}</span>
                              </div>
                              <div className="flex justify-between text-sm border-b border-solid pb-1" style={{ borderColor: 'var(--bg-border)' }}>
                                <span className="text-muted">Consumo explosivos:</span>
                                <span className="font-mono text-amber">{r.explosives}</span>
                              </div>
                            </div>
                            
                            <div className="flex-col gap-3">
                              <h4 className="text-sm font-bold text-secondary uppercase tracking-wider mb-2">Observaciones</h4>
                              <p className="text-sm bg-base p-3 rounded-md border border-solid border-border min-h-[80px]">
                                {r.obs}
                              </p>
                            </div>

                            <div className="flex-col gap-3">
                              <h4 className="text-sm font-bold text-secondary uppercase tracking-wider mb-2">Validación Legal</h4>
                              <div className="bg-base p-3 rounded-md border border-solid border-border flex items-center justify-center min-h-[80px] relative">
                                {r.signed ? (
                                  <>
                                    <div className="opacity-40 font-signature text-2xl" style={{ fontFamily: 'cursive' }}>
                                      {r.operator}
                                    </div>
                                    <div className="absolute bottom-1 right-2 text-[10px] text-muted">TS: 08-06-2026 14:32:01</div>
                                  </>
                                ) : (
                                  <span className="text-sm text-muted">Sin firma</span>
                                )}
                              </div>
                              <div className="flex justify-between items-center mt-2">
                                <span className="text-xs text-muted">Supervisor:</span>
                                {r.approvedBy ? (
                                  <span className="badge active">✓ Aprobado por {r.approvedBy}</span>
                                ) : (
                                  <button className="btn btn-primary btn-sm">Aprobar Reporte</button>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex justify-end mt-4 pt-4 border-t border-solid border-border gap-2">
                            <button className="btn btn-ghost btn-sm text-primary">Ver Formulario Completo →</button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 border-t border-solid border-border flex justify-between items-center text-sm text-muted">
          <span>Mostrando 1-6 de 142 reportes</span>
          <div className="flex gap-1">
            <button className="btn btn-secondary btn-sm" disabled>Anterior</button>
            <button className="btn btn-secondary btn-sm">Siguiente</button>
          </div>
        </div>
      </div>
    </div>
  );
}
