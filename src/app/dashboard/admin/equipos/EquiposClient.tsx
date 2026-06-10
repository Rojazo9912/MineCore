'use client';

import { useState } from 'react';
import { createEquipment, updateEquipment, cycleEquipmentStatus } from './actions';

export type EquipmentRow = {
  id: string;
  code: string;
  name: string;
  type: string;
  brand: string;
  model: string;
  status: string;
  year: number | null;
};

const EQUIPMENT_TYPES = [
  { value: 'jumbo', label: '🚜 Jumbo' },
  { value: 'scoop', label: '🔧 Scoop' },
  { value: 'camion', label: '🚛 Camión' },
  { value: 'perforadora', label: '🔩 Perforadora' },
  { value: 'compresor', label: '💨 Compresor' },
  { value: 'otro', label: '⚙️ Otro' },
];

const STATUSES = [
  { value: 'operativo', label: 'Operativo' },
  { value: 'mantenimiento', label: 'Mantenimiento' },
  { value: 'detenido', label: 'Detenido' },
  { value: 'standby', label: 'Stand-by' },
];

const statusStyles: Record<string, string> = {
  operativo: 'active',
  mantenimiento: 'warning',
  detenido: 'danger',
  standby: 'offline',
};

const typeIcons: Record<string, string> = {
  jumbo: '🚜',
  scoop: '🔧',
  camion: '🚛',
  perforadora: '🔩',
  compresor: '💨',
  otro: '⚙️',
};

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.75)' }}
      onClick={onClose}
    >
      <div
        className="bg-surface rounded-xl border border-solid border-border w-full p-6 shadow-xl animate-fadein"
        style={{ maxWidth: '480px' }}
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

type ModalMode = 'add' | 'edit' | null;

export function EquiposClient({ fleet }: { fleet: EquipmentRow[] }) {
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [editingEq, setEditingEq] = useState<EquipmentRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const closeModal = () => {
    setModalMode(null);
    setEditingEq(null);
    setError(null);
  };

  const openEdit = (eq: EquipmentRow) => {
    setEditingEq(eq);
    setModalMode('edit');
    setError(null);
  };

  const handleAddSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await createEquipment(new FormData(e.currentTarget));
      closeModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await updateEquipment(new FormData(e.currentTarget));
      closeModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar');
    } finally {
      setSaving(false);
    }
  };

  const byStatus = {
    operativo: fleet.filter(e => e.status === 'operativo').length,
    mantenimiento: fleet.filter(e => e.status === 'mantenimiento').length,
    detenido: fleet.filter(e => e.status === 'detenido').length,
    standby: fleet.filter(e => e.status === 'standby').length,
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Flota de Equipos</h1>
          <p className="page-subtitle">Catálogo de maquinaria y vehículos del proyecto</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary btn-sm" onClick={() => { setError(null); setModalMode('add'); }}>
            + Añadir Equipo
          </button>
        </div>
      </div>

      <div className="grid-4 mb-6">
        <div className="kpi-card green">
          <div className="kpi-label">Operativos</div>
          <div className="kpi-value">{byStatus.operativo}<span className="kpi-unit">/{fleet.length}</span></div>
          <div className="kpi-icon">✅</div>
        </div>
        <div className="kpi-card amber">
          <div className="kpi-label">En Mantenimiento</div>
          <div className="kpi-value">{byStatus.mantenimiento}</div>
          <div className="kpi-icon">🔧</div>
        </div>
        <div className="kpi-card red">
          <div className="kpi-label">Detenidos</div>
          <div className="kpi-value">{byStatus.detenido}</div>
          <div className="kpi-icon">🚫</div>
        </div>
        <div className="kpi-card blue">
          <div className="kpi-label">Stand-by</div>
          <div className="kpi-value">{byStatus.standby}</div>
          <div className="kpi-icon">⏸️</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Catálogo de Equipos</span>
          <span className="text-xs text-muted">{fleet.length} unidades</span>
        </div>

        {fleet.length === 0 ? (
          <div className="empty-state-premium">
            <div className="esp-icon-wrapper">
              <span className="esp-icon">🚜</span>
              <div className="esp-ring"></div>
            </div>
            <h3 className="esp-title">Sin equipos registrados</h3>
            <p className="esp-desc">
              Añade los equipos de la flota usando el botón &quot;+ Añadir Equipo&quot;.
              Podrás asignarlos a frentes y registrar tiempos muertos desde la App de campo.
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Código / Tipo</th>
                  <th>Nombre</th>
                  <th>Marca / Modelo</th>
                  <th>Año</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {fleet.map((eq) => (
                  <tr key={eq.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{typeIcons[eq.type] ?? '⚙️'}</span>
                        <div>
                          <div className="font-bold">{eq.code}</div>
                          <div className="text-xs text-muted capitalize">{eq.type}</div>
                        </div>
                      </div>
                    </td>
                    <td className="font-semibold">{eq.name}</td>
                    <td className="text-sm text-muted">
                      {eq.brand !== '—' ? `${eq.brand} ${eq.model}` : '—'}
                    </td>
                    <td className="font-mono text-sm">{eq.year ?? '—'}</td>
                    <td>
                      <span className={`badge ${statusStyles[eq.status] ?? 'offline'}`}>
                        {eq.status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEdit(eq)}
                          title="Editar equipo"
                        >
                          ✏️
                        </button>
                        <form action={cycleEquipmentStatus}>
                          <input type="hidden" name="id" value={eq.id} />
                          <input type="hidden" name="status" value={eq.status} />
                          <button
                            type="submit"
                            className="btn btn-ghost btn-sm text-amber"
                            title="Cambiar estado (ciclo)"
                          >
                            🔄
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {modalMode === 'add' && (
        <Modal title="Nuevo Equipo" onClose={closeModal}>
          <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Código *</label>
                <input name="code" required className="form-input" placeholder="JUM-01" autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Tipo *</label>
                <select name="type" required className="form-input">
                  {EQUIPMENT_TYPES.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Nombre descriptivo *</label>
              <input name="name" required className="form-input" placeholder="Ej: Jumbo de Perforación Frontal" />
            </div>
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Marca</label>
                <input name="brand" className="form-input" placeholder="Atlas Copco" />
              </div>
              <div className="form-group">
                <label className="form-label">Modelo</label>
                <input name="model" className="form-input" placeholder="Boomer 282" />
              </div>
            </div>
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Año</label>
                <input name="year" type="number" className="form-input" placeholder="2022" min="1990" max="2030" />
              </div>
              <div className="form-group">
                <label className="form-label">Estado inicial</label>
                <select name="status" className="form-input">
                  {STATUSES.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
            </div>
            {error && (
              <p className="text-sm rounded-lg p-3" style={{ color: 'var(--color-red)', background: 'rgba(239,68,68,0.1)' }}>
                {error}
              </p>
            )}
            <div className="flex gap-3 justify-end mt-2">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancelar</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Guardando…' : 'Crear Equipo'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Modal */}
      {modalMode === 'edit' && editingEq && (
        <Modal title="Editar Equipo" onClose={closeModal}>
          <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
            <input type="hidden" name="id" value={editingEq.id} />
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Código *</label>
                <input name="code" required className="form-input" defaultValue={editingEq.code} autoFocus />
              </div>
              <div className="form-group">
                <label className="form-label">Tipo *</label>
                <select name="type" required className="form-input" defaultValue={editingEq.type}>
                  {EQUIPMENT_TYPES.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Nombre descriptivo *</label>
              <input name="name" required className="form-input" defaultValue={editingEq.name} />
            </div>
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Marca</label>
                <input name="brand" className="form-input" defaultValue={editingEq.brand !== '—' ? editingEq.brand : ''} />
              </div>
              <div className="form-group">
                <label className="form-label">Modelo</label>
                <input name="model" className="form-input" defaultValue={editingEq.model !== '—' ? editingEq.model : ''} />
              </div>
            </div>
            <div className="grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Año</label>
                <input name="year" type="number" className="form-input" defaultValue={editingEq.year ?? ''} min="1990" max="2030" />
              </div>
              <div className="form-group">
                <label className="form-label">Estado</label>
                <select name="status" className="form-input" defaultValue={editingEq.status}>
                  {STATUSES.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
            </div>
            {error && (
              <p className="text-sm rounded-lg p-3" style={{ color: 'var(--color-red)', background: 'rgba(239,68,68,0.1)' }}>
                {error}
              </p>
            )}
            <div className="flex gap-3 justify-end mt-2">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancelar</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Actualizando…' : 'Actualizar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
