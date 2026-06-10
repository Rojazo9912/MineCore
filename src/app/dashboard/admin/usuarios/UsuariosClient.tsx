'use client';

import { useState } from 'react';
import { createUser, updateUser, toggleUserActive } from './actions';

export type UserRow = {
  id: string;
  name: string;
  role: string;
  phone: string;
  isActive: boolean;
  lastLogin: string;
};

const ROLES = [
  { value: 'operador', label: 'Operador' },
  { value: 'jefe_frente', label: 'Jefe de Frente' },
  { value: 'supervisor', label: 'Supervisor' },
  { value: 'gerente', label: 'Gerente' },
  { value: 'super_admin', label: 'Super Admin' },
];

const roleStyles: Record<string, string> = {
  super_admin: 'danger',
  gerente: 'info',
  supervisor: 'warning',
  jefe_frente: 'active',
  operador: 'offline',
};

const roleLabels: Record<string, string> = {
  super_admin: 'Super Admin',
  gerente: 'Gerente',
  supervisor: 'Supervisor',
  jefe_frente: 'Jefe de Frente',
  operador: 'Operador',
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
        style={{ maxWidth: '440px' }}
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

export function UsuariosClient({ users }: { users: UserRow[] }) {
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const closeModal = () => {
    setModalMode(null);
    setEditingUser(null);
    setError(null);
  };

  const openEdit = (u: UserRow) => {
    setEditingUser(u);
    setModalMode('edit');
    setError(null);
  };

  const handleAddSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await createUser(new FormData(e.currentTarget));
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
      await updateUser(new FormData(e.currentTarget));
      closeModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al actualizar');
    } finally {
      setSaving(false);
    }
  };

  const active = users.filter(u => u.isActive).length;
  const byRole = Object.entries(
    users.reduce((acc, u) => { acc[u.role] = (acc[u.role] ?? 0) + 1; return acc; }, {} as Record<string, number>)
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Gestión de Usuarios</h1>
          <p className="page-subtitle">Operadores, supervisores y administradores del proyecto</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary btn-sm" onClick={() => { setError(null); setModalMode('add'); }}>
            + Añadir Operador
          </button>
        </div>
      </div>

      <div className="grid-4 mb-6">
        <div className="kpi-card green">
          <div className="kpi-label">Usuarios Activos</div>
          <div className="kpi-value">{active}</div>
          <div className="kpi-icon">👥</div>
        </div>
        <div className="kpi-card blue">
          <div className="kpi-label">Total Usuarios</div>
          <div className="kpi-value">{users.length}</div>
          <div className="kpi-icon">📋</div>
        </div>
        <div className="kpi-card amber">
          <div className="kpi-label">Jefes de Frente</div>
          <div className="kpi-value">{users.filter(u => u.role === 'jefe_frente').length}</div>
          <div className="kpi-icon">⛏️</div>
        </div>
        <div className="kpi-card violet">
          <div className="kpi-label">Operadores</div>
          <div className="kpi-value">{users.filter(u => u.role === 'operador').length}</div>
          <div className="kpi-icon">🦺</div>
        </div>
      </div>

      {byRole.length > 0 && (
        <div className="card mb-6">
          <div className="card-header">
            <span className="card-title">Distribución por Rol</span>
          </div>
          <div className="flex gap-4 flex-wrap">
            {byRole.map(([role, count]) => (
              <div key={role} className="flex items-center gap-2">
                <span className={`badge ${roleStyles[role] ?? 'info'}`}>{roleLabels[role] ?? role}</span>
                <span className="text-sm font-bold">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <span className="card-title">Listado de Usuarios</span>
          <span className="text-xs text-muted">{users.length} registros</span>
        </div>

        {users.length === 0 ? (
          <div className="empty-state-premium">
            <div className="esp-icon-wrapper">
              <span className="esp-icon">👤</span>
              <div className="esp-ring"></div>
            </div>
            <h3 className="esp-title">Sin usuarios registrados</h3>
            <p className="esp-desc">
              Añade el primer usuario al sistema usando el botón &quot;+ Añadir Operador&quot; en la parte superior.
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Rol</th>
                  <th>Teléfono</th>
                  <th>Último Acceso</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{ background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-accent))', color: 'white' }}
                        >
                          {u.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-sm">{u.name}</div>
                          <div className="text-xs text-muted font-mono">{u.id.slice(0, 8)}…</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${roleStyles[u.role] ?? 'info'}`}>
                        {roleLabels[u.role] ?? u.role}
                      </span>
                    </td>
                    <td className="font-mono text-sm">{u.phone}</td>
                    <td className="text-sm text-muted">{u.lastLogin}</td>
                    <td>
                      <span className={`badge ${u.isActive ? 'active' : 'offline'}`}>
                        {u.isActive ? 'ACTIVO' : 'INACTIVO'}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEdit(u)}
                          title="Editar usuario"
                        >
                          ✏️
                        </button>
                        <form action={toggleUserActive}>
                          <input type="hidden" name="id" value={u.id} />
                          <input type="hidden" name="is_active" value={String(u.isActive)} />
                          <button
                            type="submit"
                            className={`btn btn-sm ${u.isActive ? 'btn-ghost text-red' : 'btn-ghost text-green'}`}
                            title={u.isActive ? 'Desactivar' : 'Activar'}
                          >
                            {u.isActive ? '🔒' : '🔓'}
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

      {modalMode === 'add' && (
        <Modal title="Nuevo Operador" onClose={closeModal}>
          <form onSubmit={handleAddSubmit} className="flex flex-col gap-4">
            <div className="form-group">
              <label className="form-label">Nombre Completo *</label>
              <input
                name="full_name"
                required
                className="form-input"
                placeholder="Ej: Juan Pérez Rodríguez"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label className="form-label">Rol *</label>
              <select name="role" required className="form-input">
                {ROLES.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Teléfono</label>
              <input name="phone" className="form-input" placeholder="+51 999 999 999" />
            </div>
            {error && (
              <p className="text-sm rounded-lg p-3" style={{ color: 'var(--color-red)', background: 'rgba(239,68,68,0.1)' }}>
                {error}
              </p>
            )}
            <div className="flex gap-3 justify-end mt-2">
              <button type="button" className="btn btn-ghost" onClick={closeModal}>Cancelar</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Guardando…' : 'Crear Usuario'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modalMode === 'edit' && editingUser && (
        <Modal title="Editar Usuario" onClose={closeModal}>
          <form onSubmit={handleEditSubmit} className="flex flex-col gap-4">
            <input type="hidden" name="id" value={editingUser.id} />
            <div className="form-group">
              <label className="form-label">Nombre Completo *</label>
              <input
                name="full_name"
                required
                className="form-input"
                defaultValue={editingUser.name}
                autoFocus
              />
            </div>
            <div className="form-group">
              <label className="form-label">Rol *</label>
              <select name="role" required className="form-input" defaultValue={editingUser.role}>
                {ROLES.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Teléfono</label>
              <input
                name="phone"
                className="form-input"
                defaultValue={editingUser.phone !== '—' ? editingUser.phone : ''}
                placeholder="+51 999 999 999"
              />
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
