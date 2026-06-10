'use client';

import React, { useState } from 'react';

export type ReportRow = {
  id: string;
  front: string;
  shift: string;
  date: string;
  operator: string;
  advance: number;
  target: number;
  status: string;
  signed: boolean;
  approvedBy: string | null;
  holes: number;
  charged: number;
  explosives: string;
  obs: string;
};

const statusStyles: Record<string, string> = {
  aprobado: 'active',
  enviado: 'info',
  borrador: 'warning',
};

export default function ReportesTable({ reports }: { reports: ReportRow[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (reports.length === 0) {
    return (
      <div className="card glassmorphic empty-state-container">
        <div className="empty-state-content">
          <div className="empty-state-icon-wrapper">
            <span className="empty-state-icon">📋</span>
            <div className="empty-state-pulse-ring"></div>
          </div>
          <h3 className="empty-state-title">Historial de Reportes Vacío</h3>
          <p className="empty-state-desc">
            Aún no se han recibido reportes del turno actual. Los registros se sincronizan automáticamente desde las PWAs de campo cuando detectan conexión.
          </p>
          <button 
            onClick={() => window.location.reload()} 
            className="btn btn-primary btn-sm flex items-center gap-2"
            style={{ margin: '0 auto', display: 'inline-flex' }}
          >
            <span>🔄</span> Actualizar Panel
          </button>
        </div>

        <style>{`
          .empty-state-container {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 380px;
            padding: var(--space-10);
            background: linear-gradient(135deg, rgba(17, 19, 24, 0.6) 0%, rgba(26, 29, 36, 0.6) 100%);
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            border: 1px solid var(--bg-border);
            text-align: center;
            box-shadow: var(--shadow-lg);
            border-radius: var(--radius-xl);
          }

          .empty-state-content {
            max-width: 440px;
            margin: 0 auto;
          }

          .empty-state-icon-wrapper {
            position: relative;
            width: 80px;
            height: 80px;
            margin: 0 auto var(--space-6);
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(245, 158, 11, 0.08);
            border-radius: var(--radius-full);
            border: 1px solid rgba(245, 158, 11, 0.2);
            color: var(--brand-primary);
            font-size: 2.2rem;
          }

          .empty-state-icon {
            z-index: 2;
            animation: float-icon 3s ease-in-out infinite;
          }

          .empty-state-pulse-ring {
            position: absolute;
            inset: -4px;
            border: 2px solid var(--brand-primary);
            border-radius: var(--radius-full);
            opacity: 0.15;
            animation: pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
          }

          .empty-state-title {
            font-size: var(--text-lg);
            font-weight: var(--font-bold);
            color: var(--text-primary);
            margin-bottom: var(--space-2);
            letter-spacing: -0.02em;
          }

          .empty-state-desc {
            font-size: var(--text-sm);
            color: var(--text-secondary);
            margin-bottom: var(--space-6);
            line-height: 1.6;
          }

          @keyframes float-icon {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-4px); }
          }

          @keyframes pulse-ring {
            0% { transform: scale(0.9); opacity: 0.2; }
            50% { transform: scale(1.1); opacity: 0; }
            100% { transform: scale(0.9); opacity: 0.2; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <>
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
              {[...new Set(reports.map(r => r.front))].map(f => (
                <option key={f}>{f}</option>
              ))}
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
                    <td className="font-mono text-sm text-muted">{r.id.length > 12 ? r.id.slice(0, 8) + '…' : r.id}</td>
                    <td>
                      <div className="text-sm font-semibold">{r.date}</div>
                      <div className="text-xs text-muted">{r.shift}</div>
                    </td>
                    <td>
                      <div className="text-sm font-bold text-primary">{r.front}</div>
                      <div className="text-xs text-muted">{r.operator}</div>
                    </td>
                    <td>
                      <div className="font-mono text-sm">
                        {r.advance}m{r.target > 0 && <span className="text-muted text-xs"> / {r.target}m</span>}
                      </div>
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
                      <span className={`badge ${statusStyles[r.status] ?? 'warning'}`}>{r.status.toUpperCase()}</span>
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
                                {r.obs || <span className="text-muted italic">Sin observaciones</span>}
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
                                    <div className="absolute bottom-1 right-2 text-[10px] text-muted">TS: {r.date}</div>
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
          <span>Mostrando {reports.length} reporte{reports.length !== 1 ? 's' : ''}</span>
          <div className="flex gap-1">
            <button className="btn btn-secondary btn-sm" disabled>Anterior</button>
            <button className="btn btn-secondary btn-sm" disabled>Siguiente</button>
          </div>
        </div>
      </div>
    </>
  );
}
