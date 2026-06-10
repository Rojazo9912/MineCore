'use client';

import { useState } from 'react';
import { localDB, generateLocalId, addToSyncQueue } from '@/lib/db/local';
import { getUserId } from '@/lib/auth/session';

const equipmentList = [
  { code: 'JUM-01', name: 'Boomer 282', type: '🚜' },
  { code: 'JUM-02', name: 'Boomer S2', type: '🚜' },
  { code: 'SCO-01', name: 'ST10', type: '🔧' },
  { code: 'SCO-03', name: 'ST14', type: '🔧' },
  { code: 'CAM-02', name: 'AD45', type: '🚛' },
  { code: 'CAM-05', name: 'AD30', type: '🚛' },
];

export default function PwaCombustiblePage() {
  const [equipment, setEquipment] = useState('JUM-01');
  const [liters, setLiters] = useState('');
  const [hours, setHours] = useState('');
  const [odometer, setOdometer] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const isValid = liters !== '' && Number(liters) > 0;

  const handleSave = async () => {
    if (!isValid) {
      setError('Ingresa los litros despachados.');
      return;
    }

    setIsSaving(true);
    setError('');

    try {
      const localId = generateLocalId('fuel');
      const userId = getUserId();
      const shiftId = '00000000-0000-0000-0000-000000000000';
      const now = new Date().toISOString();

      const payload = {
        local_id: localId,
        shift_id: shiftId,
        equipment_code: equipment,
        recorded_by: userId,
        date: now.split('T')[0],
        liters_dispensed: Number(liters),
        hours_meter: hours ? Number(hours) : null,
        odometer: odometer ? Number(odometer) : null,
        notes: notes || null,
        created_at: now,
      };

      // Store in local Dexie (generic table via sync queue only since fuel_records is not in local schema)
      await addToSyncQueue('fuel_records', 'insert', localId, payload);

      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([60, 30, 60]);
      }

      setIsSaved(true);
    } catch (err) {
      console.error('Error saving fuel record:', err);
      setError('Error al guardar. Intenta de nuevo.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isSaved) {
    return (
      <div className="p-4 flex flex-col h-full justify-center animate-fadein">
        <div
          style={{
            background: 'rgba(34,197,94,0.1)',
            border: '2px solid var(--status-active)',
            borderRadius: 'var(--radius-xl)',
            padding: 'var(--space-8)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 'var(--space-4)',
          }}
        >
          <div
            style={{
              width: '64px', height: '64px',
              borderRadius: '50%',
              background: 'var(--status-active)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontSize: '2rem',
            }}
          >
            ✓
          </div>
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 'var(--font-bold)', color: 'var(--status-active)' }}>
            Despacho Guardado
          </h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
            {liters} L para {equipment} registrados offline. Se sincronizarán al conectarse.
          </p>
          <button
            className="btn btn-primary w-full"
            onClick={() => {
              setIsSaved(false);
              setLiters('');
              setHours('');
              setOdometer('');
              setNotes('');
            }}
          >
            Nuevo Despacho
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 pb-24 animate-fadein">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-primary mb-1">Combustible</h1>
        <p className="text-sm text-muted">Registro de despacho de combustible</p>
      </header>

      {/* Equipment */}
      <div className="bg-surface border border-solid border-border rounded-xl p-4 mb-4">
        <label className="text-xs text-muted font-bold uppercase tracking-wider mb-2 block">
          Equipo abastecido
        </label>
        <select
          className="form-input text-lg font-bold w-full h-14"
          value={equipment}
          onChange={(e) => setEquipment(e.target.value)}
        >
          {equipmentList.map(eq => (
            <option key={eq.code} value={eq.code}>
              {eq.type} {eq.code} ({eq.name})
            </option>
          ))}
        </select>
      </div>

      {/* Liters — primary input */}
      <div className="bg-surface border-2 border-solid border-primary/30 rounded-xl p-4 mb-4">
        <label className="text-xs text-muted font-bold uppercase tracking-wider mb-2 block">
          Litros despachados <span className="text-red">*</span>
        </label>
        <div className="flex items-center gap-3">
          <span className="text-3xl">⛽</span>
          <input
            type="number"
            inputMode="decimal"
            placeholder="0.0"
            className="form-input text-3xl font-bold h-16 flex-1 text-amber"
            value={liters}
            onChange={(e) => setLiters(e.target.value)}
            min="0"
            step="0.1"
          />
          <span className="text-xl font-bold text-muted">L</span>
        </div>
      </div>

      {/* Secondary fields */}
      <div className="grid-2 mb-4" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div className="bg-surface border border-solid border-border rounded-xl p-4">
          <label className="text-xs text-muted font-bold uppercase tracking-wider mb-2 block">
            Horómetro (h)
          </label>
          <input
            type="number"
            inputMode="decimal"
            placeholder="—"
            className="form-input w-full h-12 font-mono"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            min="0"
          />
        </div>
        <div className="bg-surface border border-solid border-border rounded-xl p-4">
          <label className="text-xs text-muted font-bold uppercase tracking-wider mb-2 block">
            Odómetro (km)
          </label>
          <input
            type="number"
            inputMode="decimal"
            placeholder="—"
            className="form-input w-full h-12 font-mono"
            value={odometer}
            onChange={(e) => setOdometer(e.target.value)}
            min="0"
          />
        </div>
      </div>

      {/* Notes */}
      <div className="bg-surface border border-solid border-border rounded-xl p-4 mb-6">
        <label className="text-xs text-muted font-bold uppercase tracking-wider mb-2 block">
          Observaciones
        </label>
        <textarea
          className="form-input w-full min-h-[80px] text-sm"
          placeholder="Notas opcionales del despacho..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {error && (
        <div
          className="mb-4 p-3 rounded-lg text-sm text-red"
          style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}
        >
          ⚠️ {error}
        </div>
      )}

      <button
        className={`btn w-full h-14 text-lg font-bold fixed bottom-20 left-4 z-30 shadow-lg transition-all ${
          isValid ? 'btn-primary' : 'bg-subtle text-muted cursor-not-allowed border border-solid border-border'
        }`}
        style={{ width: 'calc(100% - 32px)' }}
        onClick={handleSave}
        disabled={!isValid || isSaving}
      >
        {isSaving ? 'Guardando…' : `⛽ Registrar ${liters ? `${liters} L` : 'Despacho'}`}
      </button>
    </div>
  );
}
