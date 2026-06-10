'use client';

import { useState, useRef } from 'react';
import { localDB, generateLocalId, addToSyncQueue } from '@/lib/db/local';
import { getUserId } from '@/lib/auth/session';

export default function PwaReportePage() {
  const [advance, setAdvance] = useState('');
  const [holes, setHoles] = useState('');
  const [charged, setCharged] = useState('');
  const [blasts, setBlasts] = useState('');
  const [obs, setObs] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Simple signature canvas drawing
  const getCoordinates = (canvas: HTMLCanvasElement, e: React.MouseEvent | React.TouchEvent) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    const { x, y } = getCoordinates(canvas, e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    const { x, y } = getCoordinates(canvas, e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const handleSave = async () => {
    try {
      const canvas = canvasRef.current;
      const signatureData = canvas ? canvas.toDataURL() : '';

      const localId = generateLocalId('rep');
      const shiftId = '00000000-0000-0000-0000-000000000000'; // TODO: Get from shift context
      const frontId = 'd21e8e4a-bb10-4100-80d5-5d93e6c0c279'; // NV-300 Norte

      const reportPayload = {
        front_id: frontId,
        shift_id: shiftId,
        reported_by: getUserId(),
        date: new Date().toISOString().split('T')[0],
        status: 'enviado',
        advance_meters: Number(advance) || 0,
        total_holes: Number(holes) || 0,
        charged_holes: Number(charged) || 0,
        blast_count: Number(blasts) || 0,
        observations: obs,
        signature_data: signatureData,
        signature_date: new Date().toISOString(),
        local_id: localId,
      };

      // Guardar en base de datos offline (IndexedDB)
      await localDB.frontReports.add({
        localId,
        frontId,
        shiftId,
        date: reportPayload.date,
        advanceMeters: reportPayload.advance_meters,
        totalHoles: reportPayload.total_holes,
        chargedHoles: reportPayload.charged_holes,
        blastCount: reportPayload.blast_count,
        observations: reportPayload.observations,
        signatureData: reportPayload.signature_data,
        status: 'syncing',
        syncAttempts: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      // Añadir a la cola de sincronización
      await addToSyncQueue('front_reports', 'insert', localId, reportPayload);

      setIsSaved(true);
    } catch (error) {
      console.error('Error saving report locally:', error);
      alert('Error guardando el reporte.');
    }
  };

  return (
    <div className="p-4 pb-20 animate-fadein">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-primary mb-1">Reporte de Frente</h1>
        <p className="text-sm text-muted">NV-300 Norte • Turno A</p>
      </header>

      {isSaved ? (
        <div className="bg-success/20 border-2 border-solid border-green rounded-xl p-8 flex flex-col items-center justify-center text-center animate-fadein mb-6">
          <div className="w-16 h-16 rounded-full bg-green flex items-center justify-center text-white text-3xl mb-4">
            ✓
          </div>
          <h2 className="text-xl font-bold text-green mb-2">Guardado Localmente</h2>
          <p className="text-sm text-muted">
            El reporte se ha guardado en tu dispositivo. Se enviará automáticamente cuando tengas conexión (Sync).
          </p>
          <button 
            className="btn btn-secondary mt-6 w-full"
            onClick={() => setIsSaved(false)}
          >
            Modificar reporte
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Sección 1: Avance */}
          <section className="bg-surface border border-solid border-border rounded-xl p-4">
            <h2 className="text-sm font-bold text-secondary uppercase tracking-wider mb-4 border-b border-solid border-border pb-2">1. Métricas de Avance</h2>
            
            <div className="form-group mb-4">
              <label className="form-label text-xs">Metros Avanzados (m)</label>
              <input 
                type="number" 
                inputMode="decimal"
                className="form-input text-xl font-mono p-4 h-14" 
                placeholder="0.0"
                value={advance}
                onChange={(e) => setAdvance(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label text-xs">Taladros Perf.</label>
                <input 
                  type="number" 
                  inputMode="numeric"
                  className="form-input text-lg font-mono p-3 h-12" 
                  placeholder="0"
                  value={holes}
                  onChange={(e) => setHoles(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label text-xs">Taladros Carg.</label>
                <input 
                  type="number" 
                  inputMode="numeric"
                  className="form-input text-lg font-mono p-3 h-12" 
                  placeholder="0"
                  value={charged}
                  onChange={(e) => setCharged(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group mt-4">
              <label className="form-label text-xs">Número de Tronaduras</label>
              <input 
                type="number" 
                inputMode="numeric"
                className="form-input text-lg font-mono p-3 h-12" 
                placeholder="0"
                value={blasts}
                onChange={(e) => setBlasts(e.target.value)}
              />
            </div>
          </section>

          {/* Sección 2: Condiciones */}
          <section className="bg-surface border border-solid border-border rounded-xl p-4">
            <h2 className="text-sm font-bold text-secondary uppercase tracking-wider mb-4 border-b border-solid border-border pb-2">2. Condiciones del Frente</h2>
            
            <div className="form-group">
              <label className="form-label text-xs">Observaciones y Novedades</label>
              <textarea 
                className="form-input form-textarea text-sm p-3 min-h-[120px]" 
                placeholder="Describe el tipo de roca, condiciones de agua, ventilación, o cualquier demora..."
                value={obs}
                onChange={(e) => setObs(e.target.value)}
              />
            </div>
            
            <button className="btn btn-secondary w-full mt-3 h-12 flex justify-center items-center gap-2">
              <span>📷</span> Adjuntar Foto del Frente
            </button>
          </section>

          {/* Sección 3: Firma */}
          <section className="bg-surface border border-solid border-border rounded-xl p-4">
            <h2 className="text-sm font-bold text-secondary uppercase tracking-wider mb-4 border-b border-solid border-border pb-2">3. Firma Digital (Jefe Frente)</h2>
            
            <div className="bg-base border border-solid border-border rounded-lg overflow-hidden" style={{ position: 'relative', height: '160px', width: '100%' }}>
              <canvas
                ref={canvasRef}
                width={600}
                height={320}
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', touchAction: 'none', cursor: 'crosshair', zIndex: 10 }}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-10 z-0">
                <span className="text-2xl font-bold uppercase tracking-widest rotate-[-15deg]">Firma Aquí</span>
              </div>
            </div>
            
            <div className="flex justify-between items-center mt-2">
              <span className="text-xs text-muted">Certifico la veracidad de los datos</span>
              <button type="button" className="btn btn-ghost btn-sm text-xs" onClick={clearCanvas}>Borrar firma</button>
            </div>
          </section>

          {/* Submit */}
          <button 
            type="button"
            className="btn btn-primary w-full h-14 text-lg font-bold shadow-[0_4px_15px_rgba(245,158,11,0.3)] mt-2 relative z-50"
            onClick={handleSave}
          >
            Guardar Reporte Offline
          </button>
        </div>
      )}

      {/* Initialize canvas context on mount */}
      <style>{`
        canvas {
          touch-action: none; /* Prevent scrolling while signing on mobile */
        }
      `}</style>
    </div>
  );
}
