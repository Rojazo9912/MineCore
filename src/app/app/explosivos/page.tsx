'use client';

import { useState, useEffect } from 'react';
import { localDB, generateLocalId, addToSyncQueue, type LocalExplosiveRecord } from '@/lib/db/local';
import { getUserId } from '@/lib/auth/session';

export default function PwaExplosivosPage() {
  const [product, setProduct] = useState('ANFO');
  const [lot, setLot] = useState('L-2026-08');
  const [front, setFront] = useState('NV-300 Norte');
  const [requested, setRequested] = useState('');
  const [used, setUsed] = useState('');
  const [returned, setReturned] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [recentRecords, setRecentRecords] = useState<LocalExplosiveRecord[]>([]);

  const productLots: Record<string, string> = {
    ANFO: 'L-2026-08',
    Emulsion: 'E-4421',
    Detonadores: 'D-990',
    Cordon: 'C-773',
  };

  // Load recent records from IndexedDB
  useEffect(() => {
    localDB.explosiveRecords
      .orderBy('createdAt')
      .reverse()
      .limit(5)
      .toArray()
      .then(setRecentRecords)
      .catch(() => {});
  }, [isSaved]);

  const handleProductChange = (val: string) => {
    setProduct(val);
    setLot(productLots[val] ?? '—');
  };

  const handleSave = async () => {
    if (!requested || !used) {
      alert('Ingresa la cantidad solicitada y usada.');
      return;
    }

    setIsSaving(true);
    try {
      const localId = generateLocalId('exp');
      const userId = getUserId();
      const shiftId = '00000000-0000-0000-0000-000000000000'; // TODO: get from shift context

      const frontUuids: Record<string, string> = {
        'NV-300 Norte': 'd21e8e4a-bb10-4100-80d5-5d93e6c0c279',
        'NV-300 Sur': 'd21e8e4a-bb10-4100-80d5-5d93e6c0c280',
        'Rampa Ppal': 'd21e8e4a-bb10-4100-80d5-5d93e6c0c281',
        'Galería A': 'd21e8e4a-bb10-4100-80d5-5d93e6c0c282',
        'Subnivel 2': 'd21e8e4a-bb10-4100-80d5-5d93e6c0c283',
        'NV-250 Este': 'd21e8e4a-bb10-4100-80d5-5d93e6c0c284',
      };
      const frontId = frontUuids[front] || 'd21e8e4a-bb10-4100-80d5-5d93e6c0c279';

      const payload = {
        product_name: product,
        lot_number: lot,
        front_id: frontId,
        quantity_requested: Number(requested),
        quantity_used: Number(used),
        quantity_returned: Number(returned) || 0,
        recorded_by: userId,
        shift_id: shiftId,
        status: 'enviado',
        local_id: localId,
        created_at: new Date().toISOString(),
      };

      await localDB.explosiveRecords.add({
        localId,
        shiftId,
        frontId: frontId,
        productName: product,
        unit: 'kg',
        lotNumber: lot,
        quantityRequested: payload.quantity_requested,
        quantityUsed: payload.quantity_used,
        quantityReturned: payload.quantity_returned,
        status: 'syncing',
        syncAttempts: 0,
        createdAt: payload.created_at,
      });

      await addToSyncQueue('explosive_records', 'insert', localId, payload);

      setIsSaved(true);
      setRequested('');
      setUsed('');
      setReturned('');
    } catch (err) {
      console.error('Error saving explosive record:', err);
      alert('Error al guardar. Intenta de nuevo.');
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
          <h2 className="text-xl font-bold text-green mb-2">Guardado Localmente</h2>
          <p className="text-sm text-muted mb-4">
            El registro de {product} se guardó offline. Se sincronizará automáticamente cuando haya conexión.
          </p>
          <button className="btn btn-primary w-full" onClick={() => setIsSaved(false)}>
            Nuevo Registro
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 pb-20 animate-fadein">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-primary mb-1">Registro de Explosivos</h1>
        <p className="text-sm text-muted">Control de consumo en el frente</p>
      </header>

      <div className="bg-surface border border-solid border-border rounded-xl p-4 flex flex-col gap-4">
        <div className="form-group">
          <label className="form-label text-xs">Frente</label>
          <select
            className="form-input text-base font-semibold h-12"
            value={front}
            onChange={e => setFront(e.target.value)}
          >
            <option value="NV-300 Norte">NV-300 Norte</option>
            <option value="NV-300 Sur">NV-300 Sur</option>
            <option value="Rampa Ppal">Rampa Ppal</option>
            <option value="Galería A">Galería A</option>
            <option value="Subnivel 2">Subnivel 2</option>
            <option value="NV-250 Este">NV-250 Este</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label text-xs">Producto (Lote: {lot})</label>
          <select
            className="form-input text-lg font-bold h-12"
            value={product}
            onChange={e => handleProductChange(e.target.value)}
          >
            <option value="ANFO">ANFO (L-2026-08)</option>
            <option value="Emulsion">Emulsión (E-4421)</option>
            <option value="Detonadores">Detonadores (D-990)</option>
            <option value="Cordon">Cordón Detonante (C-773)</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label text-xs">Cantidad Solicitada (kg / uds)</label>
          <input
            type="number"
            inputMode="decimal"
            className="form-input text-xl font-mono p-4 h-14 bg-base"
            placeholder="0.0"
            value={requested}
            onChange={e => setRequested(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label text-xs">Cantidad Usada</label>
            <input
              type="number"
              inputMode="decimal"
              className="form-input text-lg font-mono p-3 h-12 border-amber"
              placeholder="0.0"
              value={used}
              onChange={e => setUsed(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label text-xs">Devolución</label>
            <input
              type="number"
              inputMode="decimal"
              className="form-input text-lg font-mono p-3 h-12 border-green"
              placeholder="0.0"
              value={returned}
              onChange={e => setReturned(e.target.value)}
            />
          </div>
        </div>

        {requested && used && Number(requested) > 0 && (
          <div className="bg-subtle rounded-lg p-3 text-sm">
            <span className="text-muted">Merma estimada: </span>
            <span className={`font-bold font-mono ${Number(requested) - Number(used) - (Number(returned) || 0) > 0 ? 'text-red' : 'text-green'}`}>
              {Math.max(0, Number(requested) - Number(used) - (Number(returned) || 0))} uds/kg
            </span>
          </div>
        )}

        <button
          className="btn btn-primary h-14 mt-4 w-full shadow-lg text-lg"
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? 'Guardando…' : 'Guardar Consumo'}
        </button>
      </div>

      <div className="mt-6">
        <h2 className="text-sm font-bold text-muted uppercase tracking-wider mb-3 px-2">Registros del Turno</h2>
        {recentRecords.length === 0 ? (
          <div className="bg-base border border-solid border-border rounded-xl p-4 text-center text-muted text-sm opacity-70">
            Sin registros guardados aún
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {recentRecords.map((rec) => (
              <div
                key={rec.localId}
                className="bg-base border border-solid border-border rounded-xl p-4 flex items-center justify-between"
              >
                <div>
                  <div className="font-bold">{rec.productName}</div>
                  <div className="text-xs text-muted">Lote: {rec.lotNumber} • {rec.frontId}</div>
                </div>
                <div className="text-right font-mono text-sm">
                  <div>Sol: {rec.quantityRequested}</div>
                  <div className="text-amber">Usado: {rec.quantityUsed}</div>
                  {rec.quantityReturned > 0 && <div className="text-green">Dev: {rec.quantityReturned}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
