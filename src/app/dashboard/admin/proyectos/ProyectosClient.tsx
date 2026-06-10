'use client';

import { useState } from 'react';
import { createProject, updateProject, createSector, updateSector, createFront, updateFront } from './actions';

export type FrontRow = {
  id: string;
  name: string;
  code: string;
  type: string;
  isActive: boolean;
  targetMeters: number;
};

export type SectorRow = {
  id: string;
  name: string;
  code: string;
  fronts: FrontRow[];
};

export type ProjectRow = {
  id: string;
  name: string;
  code: string;
  type: string;
  location: string;
  isActive: boolean;
  sectors: SectorRow[];
};

const PROJECT_TYPES = [
  { value: 'subterranea', label: 'Subterránea' },
  { value: 'tajo_abierto', label: 'Tajo Abierto' },
];

const FRONT_TYPES = [
  { value: 'avance', label: 'Avance' },
  { value: 'desarrollo', label: 'Desarrollo' },
  { value: 'produccion', label: 'Producción' },
  { value: 'servicio', label: 'Servicio' },
];

const frontTypeLabels: Record<string, string> = {
  avance: 'Avance',
  desarrollo: 'Desarrollo',
  produccion: 'Producción',
  servicio: 'Servicio',
};

const projectTypeLabels: Record<string, string> = {
  subterranea: 'Subterránea',
  tajo_abierto: 'Tajo Abierto',
};

function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.75)' }}
      onClick={onClose}
    >
      <div
        className="bg-surface rounded-xl border border-solid border-border w-full p-6 shadow-xl animate-fadein"
        style={{ maxWidth: wide ? '520px' : '440px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold">{title}</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

type ModalState =
  | { type: 'none' }
  | { type: 'addProject' }
  | { type: 'editProject'; project: ProjectRow }
  | { type: 'addSector'; defaultProjectId: string }
  | { type: 'editSector'; sector: SectorRow }
  | { type: 'addFront'; defaultSectorId: string }
  | { type: 'editFront'; front: FrontRow };

export function ProyectosClient({ projects }: { projects: ProjectRow[] }) {
  const [modal, setModal] = useState<ModalState>({ type: 'none' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allSectors: Array<SectorRow & { projectName: string }> = projects.flatMap(p =>
    p.sectors.map(s => ({ ...s, projectName: p.name }))
  );

  const closeModal = () => {
    setModal({ type: 'none' });
    setError(null);
  };

  const withSave = async (fn: () => Promise<void>) => {
    setSaving(true);
    setError(null);
    try {
      await fn();
      closeModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const totalFronts = projects.reduce((sum, p) => sum + p.sectors.reduce((ss, s) => ss + s.fronts.length, 0), 0);
  const activeFronts = projects.reduce(
    (sum, p) => sum + p.sectors.reduce((ss, s) => ss + s.fronts.filter(f => f.isActive).length, 0), 0
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Proyectos y Frentes</h1>
          <p className="page-subtitle">Estructura operativa: Proyectos → Sectores → Frentes</p>
        </div>
        <div className="page-actions">
          {projects.length > 0 && (
            <>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => { setError(null); setModal({ type: 'addSector', defaultProjectId: projects[0].id }); }}
              >
                + Sector
              </button>
              {allSectors.length > 0 && (
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => { setError(null); setModal({ type: 'addFront', defaultSectorId: allSectors[0].id }); }}
                >
                  + Frente
                </button>
              )}
            </>
          )}
          <button
            className="btn btn-primary btn-sm"
            onClick={() => { setError(null); setModal({ type: 'addProject' }); }}
          >
            + Proyecto
          </button>
        </div>
      </div>

      <div className="grid-4 mb-6">
        <div className="kpi-card blue">
          <div className="kpi-label">Proyectos</div>
          <div className="kpi-value">{projects.length}</div>
          <div className="kpi-icon">🏗️</div>
        </div>
        <div className="kpi-card amber">
          <div className="kpi-label">Sectores</div>
          <div className="kpi-value">{projects.reduce((s, p) => s + p.sectors.length, 0)}</div>
          <div className="kpi-icon">🗺️</div>
        </div>
        <div className="kpi-card green">
          <div className="kpi-label">Frentes Activos</div>
          <div className="kpi-value">{activeFronts}</div>
          <div className="kpi-icon">⛏️</div>
        </div>
        <div className="kpi-card violet">
          <div className="kpi-label">Total Frentes</div>
          <div className="kpi-value">{totalFronts}</div>
          <div className="kpi-icon">📋</div>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state-premium">
          <div className="esp-icon-wrapper">
            <span className="esp-icon">🏗️</span>
            <div className="esp-ring"></div>
          </div>
          <h3 className="esp-title">Sin proyectos configurados</h3>
          <p className="esp-desc">
            Crea el primer proyecto minero usando el botón &quot;+ Proyecto&quot;. Luego podrás añadir sectores y frentes de operación.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {projects.map((project) => (
            <div key={project.id} className="card">
              <div className="flex items-start justify-between mb-4 pb-4 border-b border-solid border-border">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="text-lg font-bold">{project.name}</h2>
                    <span className="badge info">{project.code}</span>
                    <span className={`badge ${project.isActive ? 'active' : 'offline'}`}>
                      {project.isActive ? 'ACTIVO' : 'INACTIVO'}
                    </span>
                  </div>
                  <div className="text-sm text-muted">
                    {projectTypeLabels[project.type] ?? project.type} • {project.location}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => { setError(null); setModal({ type: 'editProject', project }); }}
                  >
                    ✏️ Editar
                  </button>
                  <button
                    className="btn btn-ghost btn-sm text-xs"
                    onClick={() => { setError(null); setModal({ type: 'addSector', defaultProjectId: project.id }); }}
                  >
                    + Sector
                  </button>
                </div>
              </div>

              {project.sectors.length === 0 ? (
                <p className="text-sm text-muted text-center p-4">
                  Sin sectores. Haz click en &quot;+ Sector&quot; para añadir uno.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {project.sectors.map((sector) => (
                    <div key={sector.id}>
                      <div className="flex items-center gap-2 mb-3">
                        <div style={{ width: '6px', height: '16px', background: 'var(--brand-primary)', borderRadius: '3px', flexShrink: 0 }} />
                        <h3 className="font-bold text-sm">
                          {sector.name}
                          <span className="ml-2 text-xs text-muted font-normal">({sector.code})</span>
                        </h3>
                        <span className="badge info text-xs">{sector.fronts.length} frentes</span>
                        <button
                          className="btn btn-ghost btn-sm text-xs ml-auto"
                          onClick={() => { setError(null); setModal({ type: 'editSector', sector }); }}
                        >
                          ✏️
                        </button>
                        <button
                          className="btn btn-ghost btn-sm text-xs"
                          onClick={() => { setError(null); setModal({ type: 'addFront', defaultSectorId: sector.id }); }}
                        >
                          + Frente
                        </button>
                      </div>

                      {sector.fronts.length === 0 ? (
                        <p className="text-xs text-muted ml-4 mb-2">Sin frentes en este sector.</p>
                      ) : (
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                            gap: 'var(--space-3)',
                            marginLeft: 'var(--space-4)',
                          }}
                        >
                          {sector.fronts.map((front) => (
                            <div
                              key={front.id}
                              className="bg-subtle rounded-lg p-3 border border-solid border-border"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-bold text-sm">{front.name}</span>
                                <span className={`badge ${front.isActive ? 'active' : 'offline'} text-xs`}>
                                  {front.isActive ? 'OP' : 'OFF'}
                                </span>
                              </div>
                              <div className="text-xs text-muted mb-2">
                                {frontTypeLabels[front.type] ?? front.type} • {front.code}
                              </div>
                              {front.targetMeters > 0 && (
                                <div className="text-xs text-amber">Meta: {front.targetMeters} m/día</div>
                              )}
                              <button
                                className="btn btn-ghost btn-sm text-xs mt-2 w-full"
                                onClick={() => { setError(null); setModal({ type: 'editFront', front }); }}
                              >
                                ✏️ Editar
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ── Add Project Modal ──────────────────────────────────────────────────── */}
      {modal.type === 'addProject' && (
        <Modal title="Nuevo Proyecto" onClose={closeModal} wide>
          <form
            onSubmit={(e) => { e.preventDefault(); withSave(() => createProject(new FormData(e.currentTarget))); }}
            className="flex flex-col gap-4"
          >
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Nombre del Proyecto *</label>
                <input name="name" required className="form-input" placeholder="Ej: Mina Cobriza" autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Código *</label>
                <input name="code" required className="form-input" placeholder="MCZ" />
              </div>
              <div className="form-group">
                <label className="form-label">Tipo *</label>
                <select name="type" required className="form-input">
                  {PROJECT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Ubicación</label>
                <input name="location" className="form-input" placeholder="Ej: Huancavelica, Perú" />
              </div>
            </div>
            <ErrorBanner error={error} />
            <FormButtons onCancel={closeModal} saving={saving} label="Crear Proyecto" />
          </form>
        </Modal>
      )}

      {/* ── Edit Project Modal ─────────────────────────────────────────────────── */}
      {modal.type === 'editProject' && (
        <Modal title="Editar Proyecto" onClose={closeModal} wide>
          <form
            onSubmit={(e) => { e.preventDefault(); withSave(() => updateProject(new FormData(e.currentTarget))); }}
            className="flex flex-col gap-4"
          >
            <input type="hidden" name="id" value={modal.project.id} />
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Nombre *</label>
                <input name="name" required className="form-input" defaultValue={modal.project.name} autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Código *</label>
                <input name="code" required className="form-input" defaultValue={modal.project.code} />
              </div>
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select name="type" className="form-input" defaultValue={modal.project.type}>
                  {PROJECT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Ubicación</label>
                <input name="location" className="form-input" defaultValue={modal.project.location !== '—' ? modal.project.location : ''} />
              </div>
              <div className="form-group">
                <label className="form-label">Estado</label>
                <select name="is_active" className="form-input" defaultValue={String(modal.project.isActive)}>
                  <option value="true">Activo</option>
                  <option value="false">Inactivo</option>
                </select>
              </div>
            </div>
            <ErrorBanner error={error} />
            <FormButtons onCancel={closeModal} saving={saving} label="Actualizar" />
          </form>
        </Modal>
      )}

      {/* ── Add Sector Modal ───────────────────────────────────────────────────── */}
      {modal.type === 'addSector' && (
        <Modal title="Nuevo Sector" onClose={closeModal}>
          <form
            onSubmit={(e) => { e.preventDefault(); withSave(() => createSector(new FormData(e.currentTarget))); }}
            className="flex flex-col gap-4"
          >
            <div className="form-group">
              <label className="form-label">Proyecto *</label>
              <select name="project_id" required className="form-input" defaultValue={modal.defaultProjectId}>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Nombre del Sector *</label>
              <input name="name" required className="form-input" placeholder="Ej: Nivel 300 Norte" autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Código *</label>
              <input name="code" required className="form-input" placeholder="NV300N" />
            </div>
            <ErrorBanner error={error} />
            <FormButtons onCancel={closeModal} saving={saving} label="Crear Sector" />
          </form>
        </Modal>
      )}

      {/* ── Edit Sector Modal ──────────────────────────────────────────────────── */}
      {modal.type === 'editSector' && (
        <Modal title="Editar Sector" onClose={closeModal}>
          <form
            onSubmit={(e) => { e.preventDefault(); withSave(() => updateSector(new FormData(e.currentTarget))); }}
            className="flex flex-col gap-4"
          >
            <input type="hidden" name="id" value={modal.sector.id} />
            <div className="form-group">
              <label className="form-label">Nombre *</label>
              <input name="name" required className="form-input" defaultValue={modal.sector.name} autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Código *</label>
              <input name="code" required className="form-input" defaultValue={modal.sector.code} />
            </div>
            <ErrorBanner error={error} />
            <FormButtons onCancel={closeModal} saving={saving} label="Actualizar" />
          </form>
        </Modal>
      )}

      {/* ── Add Front Modal ────────────────────────────────────────────────────── */}
      {modal.type === 'addFront' && (
        <Modal title="Nuevo Frente" onClose={closeModal} wide>
          <form
            onSubmit={(e) => { e.preventDefault(); withSave(() => createFront(new FormData(e.currentTarget))); }}
            className="flex flex-col gap-4"
          >
            <div className="form-group">
              <label className="form-label">Sector *</label>
              <select name="sector_id" required className="form-input" defaultValue={modal.defaultSectorId}>
                {allSectors.map(s => (
                  <option key={s.id} value={s.id}>{s.projectName} › {s.name} ({s.code})</option>
                ))}
              </select>
            </div>
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Nombre del Frente *</label>
                <input name="name" required className="form-input" placeholder="Ej: NV-300 Norte" autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Código *</label>
                <input name="code" required className="form-input" placeholder="NV300N-FR1" />
              </div>
              <div className="form-group">
                <label className="form-label">Tipo *</label>
                <select name="type" required className="form-input">
                  {FRONT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Meta (m/día)</label>
                <input name="target_meters_day" type="number" className="form-input" placeholder="0" min="0" step="0.1" />
              </div>
            </div>
            <ErrorBanner error={error} />
            <FormButtons onCancel={closeModal} saving={saving} label="Crear Frente" />
          </form>
        </Modal>
      )}

      {/* ── Edit Front Modal ───────────────────────────────────────────────────── */}
      {modal.type === 'editFront' && (
        <Modal title="Editar Frente" onClose={closeModal} wide>
          <form
            onSubmit={(e) => { e.preventDefault(); withSave(() => updateFront(new FormData(e.currentTarget))); }}
            className="flex flex-col gap-4"
          >
            <input type="hidden" name="id" value={modal.front.id} />
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Nombre *</label>
                <input name="name" required className="form-input" defaultValue={modal.front.name} autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Código *</label>
                <input name="code" required className="form-input" defaultValue={modal.front.code} />
              </div>
              <div className="form-group">
                <label className="form-label">Tipo *</label>
                <select name="type" required className="form-input" defaultValue={modal.front.type}>
                  {FRONT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Meta (m/día)</label>
                <input
                  name="target_meters_day"
                  type="number"
                  className="form-input"
                  defaultValue={modal.front.targetMeters || ''}
                  min="0"
                  step="0.1"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Estado</label>
                <select name="is_active" className="form-input" defaultValue={String(modal.front.isActive)}>
                  <option value="true">Activo (Operativo)</option>
                  <option value="false">Inactivo</option>
                </select>
              </div>
            </div>
            <ErrorBanner error={error} />
            <FormButtons onCancel={closeModal} saving={saving} label="Actualizar" />
          </form>
        </Modal>
      )}
    </>
  );
}

function ErrorBanner({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p className="text-sm rounded-lg p-3" style={{ color: 'var(--color-red)', background: 'rgba(239,68,68,0.1)' }}>
      {error}
    </p>
  );
}

function FormButtons({ onCancel, saving, label }: { onCancel: () => void; saving: boolean; label: string }) {
  return (
    <div className="flex gap-3 justify-end mt-2">
      <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancelar</button>
      <button type="submit" className="btn btn-primary" disabled={saving}>
        {saving ? 'Guardando…' : label}
      </button>
    </div>
  );
}
