'use client';

import { useState } from 'react';
import { localDB, generateLocalId, addToSyncQueue } from '@/lib/db/local';
import { getUserId } from '@/lib/auth/session';

const checklistItems = [
  { id: '1', key: 'frenos', label: 'Frenos de servicio y parqueo operativos', category: 'seguridad', isCritical: true },
  { id: '2', key: 'direccion', label: 'Sistema de dirección sin fugas ni ruidos', category: 'mecanico', isCritical: true },
  { id: '3', key: 'luces', label: 'Luces delanteras y traseras funcionando', category: 'operacional', isCritical: false },
  { id: '4', key: 'extintor', label: 'Extintor cargado, precintado y accesible', category: 'seguridad', isCritical: true },
  { id: '5', key: 'niveles', label: 'Niveles de aceite (motor, hidráulico, trans)', category: 'mecanico', isCritical: false },
  { id: '6', key: 'neumaticos', label: 'Estado de neumáticos / orugas', category: 'mecanico', isCritical: false },
  { id: '7', key: 'alarma', label: 'Alarma de retroceso y bocina', category: 'seguridad', isCritical: true },
];

type ItemStatus = 'ok' | 'fail' | 'na' | null;

export default function PwaChecklistPage() {
  const [equipment, setEquipment] = useState('JUM-01');
  const [statuses, setStatuses] = useState<Record<string, ItemStatus>>({});
  const [photos, setPhotos] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const completedCount = Object.keys(statuses).filter(k => statuses[k] !== null).length;
  const totalCount = checklistItems.length;
  const progress = (completedCount / totalCount) * 100;

  const handleStatus = (id: string, status: ItemStatus) => {
    // Haptic feedback on each tap
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(status === 'fail' ? [30, 10, 30] : 25);
    }
    setStatuses(prev => ({ ...prev, [id]: status }));
  };

  const handleSave = async () => {
    if (completedCount < totalCount) {
      alert('Debes completar todos los ítems antes de guardar.');
      return;
    }

    setIsSaving(true);
    try {
      const localId = generateLocalId('chk');
      const userId = getUserId();
      const shiftId = '00000000-0000-0000-0000-000000000000'; // TODO: from shift context
      const now = new Date().toISOString();

      const items = checklistItems.map(item => ({
        itemKey: item.key,
        label: item.label,
        isCritical: item.isCritical,
        status: statuses[item.id] ?? 'na',
        notes: notes[item.id] ?? '',
        photoLocalKey: photos[item.id] ? `photo_${localId}_${item.key}` : undefined,
      }));

      const criticalFails = items.filter(i => i.isCritical && i.status === 'fail').length;
      const score = Math.round(
        (items.filter(i => i.status === 'ok').length / items.filter(i => i.status !== 'na').length || 0) * 100
      );
      const checklistStatus = criticalFails > 0 ? 'rechazado' : 'aprobado';

      const payload = {
        equipment_name: equipment,
        operator_id: userId,
        shift_id: shiftId,
        score,
        critical_fails: criticalFails,
        status: checklistStatus,
        items,
        local_id: localId,
        completed_at: now,
      };

      await localDB.checklists.add({
        localId,
        templateId: 'default',
        equipmentId: equipment,
        shiftId,
        operatorId: userId,
        date: now.split('T')[0],
        signatureData: '',
        items,
        status: 'syncing',
        syncAttempts: 0,
        createdAt: now,
      });

      await addToSyncQueue('checklists', 'insert', localId, payload);

      setIsSaved(true);
    } catch (err) {
      console.error('Error saving checklist:', err);
      alert('Error al guardar el checklist. Intenta de nuevo.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isSaved) {
    return (
      <div className="p-4 flex flex-col h-full justify-center">
        <div className="bg-success/20 border-2 border-solid border-green rounded-xl p-8 flex flex-col items-center justify-center text-center animate-fadein">
          <div className="w-16 h-16 rounded-full bg-green flex items-center justify-center text-white text-3xl mb-4">
            ✓
          </div>
          <h2 className="text-xl font-bold text-green mb-2">Checklist Guardado</h2>
          <p className="text-sm text-muted mb-4">
            El checklist pre-uso del equipo {equipment} se registró offline y se enviará al sincronizar.
          </p>
          <button
            className="btn btn-primary w-full"
            onClick={() => {
              setIsSaved(false);
              setStatuses({});
              setNotes({});
              setPhotos({});
            }}
          >
            Nuevo Checklist
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 pb-24 animate-fadein">
      <header className="mb-4">
        <h1 className="text-2xl font-bold text-primary mb-1">Checklist Pre-Uso</h1>
        <p className="text-sm text-muted">Inspección de seguridad obligatoria</p>
      </header>

      {/* Equipment Selector */}
      <div className="bg-surface border border-solid border-border rounded-xl p-4 mb-6">
        <label className="text-xs text-muted font-bold uppercase tracking-wider mb-2 block">Equipo a inspeccionar</label>
        <select
          className="form-input text-lg font-bold w-full h-14 bg-base border-border"
          value={equipment}
          onChange={(e) => setEquipment(e.target.value)}
        >
          <option value="JUM-01">🚜 JUM-01 (Boomer 282)</option>
          <option value="SCO-03">🔧 SCO-03 (ST14)</option>
          <option value="CAM-05">🚛 CAM-05 (AD30)</option>
          <option value="JUM-02">🚜 JUM-02 (Boomer S2)</option>
          <option value="SCO-01">🔧 SCO-01 (ST10)</option>
          <option value="CAM-02">🚛 CAM-02 (AD45)</option>
        </select>
      </div>

      {/* Progress */}
      <div className="mb-6 sticky top-0 z-20 bg-base pt-2 pb-4 border-b border-solid border-border">
        <div className="flex justify-between text-xs font-bold text-muted uppercase tracking-wider mb-2">
          <span>Progreso de Inspección</span>
          <span style={{
            color: completedCount === totalCount
              ? 'var(--status-active)'
              : completedCount >= Math.floor(totalCount / 2)
              ? 'var(--brand-primary)'
              : 'var(--text-muted)'
          }}>
            {completedCount} / {totalCount}
          </span>
        </div>
        <div className="progress-bar h-2 bg-subtle">
          <div
            className="progress-fill transition-all duration-500"
            style={{
              width: `${progress}%`,
              background: completedCount === totalCount
                ? 'var(--status-active)'
                : completedCount >= Math.floor(totalCount / 2)
                ? 'linear-gradient(90deg, var(--brand-primary), var(--status-active))'
                : 'var(--status-danger)',
              boxShadow: completedCount === totalCount
                ? '0 0 8px rgba(34,197,94,0.5)'
                : 'none',
            }}
          />
        </div>
        {completedCount < totalCount && (
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 'var(--space-2)' }}>
            {totalCount - completedCount} ítem{totalCount - completedCount !== 1 ? 's' : ''} pendiente{totalCount - completedCount !== 1 ? 's' : ''}
          </p>
        )}
        {completedCount === totalCount && (
          <p style={{ fontSize: '11px', color: 'var(--status-active)', marginTop: 'var(--space-2)', fontWeight: 600 }}>
            ✓ Inspección completa — listo para firmar
          </p>
        )}
      </div>

      {/* Checklist Items */}
      <div className="flex flex-col gap-4 mb-8">
        {checklistItems.map((item) => {
          const status = statuses[item.id];
          const isCritical = item.isCritical;

          return (
            <div
              key={item.id}
              className={`bg-surface border-2 border-solid rounded-xl p-4 transition-colors ${
                status === 'ok' ? 'border-green/50 bg-success/5'
                : status === 'fail' ? 'border-red bg-danger/10 shadow-[0_0_15px_rgba(239,68,68,0.15)]'
                : status === 'na' ? 'border-border opacity-60'
                : 'border-border'
              }`}
            >
              <div className="flex justify-between items-start mb-3 gap-2">
                <div className="flex flex-wrap gap-2 mb-1">
                  <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${
                    item.category === 'seguridad' ? 'bg-danger/20 text-red'
                    : item.category === 'mecanico' ? 'bg-warning/20 text-amber'
                    : 'bg-info/20 text-blue'
                  }`}>
                    {item.category}
                  </span>
                  {isCritical && (
                    <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-red text-white flex items-center gap-1">
                      <span>🚨</span> CRÍTICO
                    </span>
                  )}
                </div>
              </div>

              <h3 className="text-base font-bold text-primary mb-4 leading-tight">{item.label}</h3>

              <div className="flex gap-2 h-14">
                <button
                  className={`flex-1 rounded-lg font-bold text-lg border-2 border-solid transition-colors flex items-center justify-center ${
                    status === 'ok'
                      ? 'bg-green border-green text-white shadow-glow-green'
                      : 'bg-base border-border text-muted hover:border-green hover:text-green'
                  }`}
                  onClick={() => handleStatus(item.id, 'ok')}
                >
                  ✓ OK
                </button>
                <button
                  className={`flex-1 rounded-lg font-bold text-lg border-2 border-solid transition-colors flex items-center justify-center ${
                    status === 'fail'
                      ? 'bg-red border-red text-white shadow-glow-red'
                      : 'bg-base border-border text-muted hover:border-red hover:text-red'
                  }`}
                  onClick={() => handleStatus(item.id, 'fail')}
                >
                  ✗ FALLA
                </button>
                <button
                  className={`w-16 rounded-lg font-bold text-sm border-2 border-solid transition-colors flex items-center justify-center ${
                    status === 'na'
                      ? 'bg-subtle border-muted text-primary'
                      : 'bg-base border-border text-muted hover:bg-subtle'
                  }`}
                  onClick={() => handleStatus(item.id, 'na')}
                >
                  N/A
                </button>
              </div>

              {/* Expansion for Fails */}
              {status === 'fail' && (
                <div className="mt-4 pt-4 border-t border-solid border-red/30 animate-fadein">
                  <div className="text-xs font-bold text-red uppercase tracking-wider mb-2 flex items-center gap-1">
                    <span>⚠️</span> Requiere evidencia
                  </div>

                  <button
                    className={`w-full h-12 rounded-lg border-2 border-dashed flex items-center justify-center gap-2 font-bold mb-3 transition-colors ${
                      photos[item.id]
                        ? 'bg-success/20 border-green text-green'
                        : 'bg-base border-red/50 text-red hover:bg-danger/20'
                    }`}
                    onClick={() => setPhotos(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                  >
                    {photos[item.id] ? (
                      <><span>✓</span> Foto adjuntada</>
                    ) : (
                      <><span>📷</span> Tomar foto del problema</>
                    )}
                  </button>

                  <textarea
                    className="w-full bg-base border border-solid border-red/30 rounded-lg p-3 text-sm min-h-[80px] text-primary focus:border-red outline-none"
                    placeholder="Describe el problema detectado..."
                    value={notes[item.id] || ''}
                    onChange={(e) => setNotes(prev => ({ ...prev, [item.id]: e.target.value }))}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <button
        className={`btn w-full h-14 text-lg font-bold fixed bottom-20 left-4 w-[calc(100%-32px)] z-30 shadow-lg transition-all ${
          completedCount === totalCount
            ? 'btn-primary'
            : 'bg-subtle text-muted cursor-not-allowed border border-solid border-border'
        }`}
        onClick={handleSave}
        disabled={completedCount !== totalCount || isSaving}
      >
        {isSaving ? 'Guardando…' : `Firmar y Guardar ${completedCount === totalCount ? '✓' : ''}`}
      </button>
    </div>
  );
}
