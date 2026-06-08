'use client';

import { useState } from 'react';

export default function PwaExplosivosPage() {
  const [product, setProduct] = useState('ANFO');
  const [requested, setRequested] = useState('');
  const [used, setUsed] = useState('');
  const [returned, setReturned] = useState('');

  return (
    <div className="p-4 pb-20 animate-fadein">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-primary mb-1">Registro de Explosivos</h1>
        <p className="text-sm text-muted">Control de consumo en el frente</p>
      </header>

      <div className="bg-surface border border-solid border-border rounded-xl p-4 flex flex-col gap-4">
        <div className="form-group">
          <label className="form-label text-xs">Producto (Lote)</label>
          <select 
            className="form-input text-lg font-bold h-12"
            value={product}
            onChange={e => setProduct(e.target.value)}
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

        <button className="btn btn-primary h-14 mt-4 w-full shadow-lg text-lg">
          Guardar Consumo
        </button>
      </div>

      <div className="mt-6">
        <h2 className="text-sm font-bold text-muted uppercase tracking-wider mb-3 px-2">Registros del Turno</h2>
        <div className="bg-base border border-solid border-border rounded-xl p-4 flex items-center justify-between opacity-70">
          <div>
            <div className="font-bold">Emulsión</div>
            <div className="text-xs text-muted">Lote: E-4421</div>
          </div>
          <div className="text-right font-mono">
            <div>Solicitado: 100 kg</div>
            <div className="text-amber">Usado: 100 kg</div>
          </div>
        </div>
      </div>
    </div>
  );
}
