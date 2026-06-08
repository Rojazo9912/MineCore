'use client';

import { useState, useEffect } from 'react';
import { localDB, getPendingSyncCount } from '@/lib/db/local';
import { syncNow } from '@/lib/sync/engine';

export default function PwaSyncPage() {
  const [queueCount, setQueueCount] = useState(0);
  const [items, setItems] = useState<any[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<{ synced: number; errors: number } | null>(null);

  const loadQueue = async () => {
    const count = await getPendingSyncCount();
    setQueueCount(count);
    
    const pendingItems = await localDB.syncQueue.orderBy('createdAt').toArray();
    setItems(pendingItems);
  };

  useEffect(() => {
    loadQueue();
    const interval = setInterval(loadQueue, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleManualSync = async () => {
    if (!navigator.onLine) {
      alert("No hay conexión a internet para sincronizar.");
      return;
    }
    
    setIsSyncing(true);
    setLastSync(null);
    
    const result = await syncNow();
    
    setLastSync(result);
    setIsSyncing(false);
    loadQueue();
  };

  const getTableNameFriendly = (table: string) => {
    if (table === 'front_reports') return 'Reporte de Frente';
    if (table === 'explosive_records') return 'Consumo de Explosivos';
    if (table === 'checklists') return 'Checklist HSE';
    return table;
  };

  return (
    <div className="p-4 pb-20 animate-fadein">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-primary mb-1">Estado de Red</h1>
        <p className="text-sm text-muted">Sincronización con la Nube</p>
      </header>

      <div className="bg-surface border border-solid border-border rounded-xl p-6 flex flex-col items-center justify-center text-center mb-6">
        <div className="w-16 h-16 rounded-full bg-base border-2 border-solid border-border flex items-center justify-center text-3xl mb-4 relative">
          ☁️
          {queueCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-danger w-4 h-4 rounded-full border-2 border-solid border-surface"></span>
          )}
        </div>
        <h2 className="text-xl font-bold text-white mb-2">
          {queueCount === 0 ? 'Todo al día' : `${queueCount} Registros Pendientes`}
        </h2>
        <p className="text-sm text-muted mb-6">
          {queueCount === 0 
            ? 'Tus datos están sincronizados con la base de datos central.' 
            : 'Estos datos se guardaron localmente y se enviarán al recuperar la señal.'}
        </p>

        <button 
          className="btn btn-primary w-full h-12 shadow-[0_4px_15px_rgba(245,158,11,0.2)]"
          onClick={handleManualSync}
          disabled={isSyncing || queueCount === 0}
        >
          {isSyncing ? 'Sincronizando...' : 'Forzar Sincronización'}
        </button>

        {lastSync && (
          <div className={`mt-4 text-sm ${lastSync.errors > 0 ? 'text-danger' : 'text-green'}`}>
            {lastSync.synced} subidos exitosamente. {lastSync.errors > 0 ? `${lastSync.errors} errores.` : ''}
          </div>
        )}
      </div>

      {queueCount > 0 && (
        <div>
          <h3 className="text-sm font-bold text-muted uppercase tracking-wider mb-3 px-2">Cola de Subida</h3>
          <div className="flex flex-col gap-3">
            {items.map(item => (
              <div key={item.id} className="bg-base border border-solid border-border rounded-lg p-3 flex justify-between items-center">
                <div>
                  <div className="font-bold text-sm">{getTableNameFriendly(item.tableName)}</div>
                  <div className="text-xs text-muted">Intento: {item.attempts} • {new Date(item.createdAt).toLocaleTimeString()}</div>
                  {item.lastError && (
                    <div className="text-xs text-danger mt-1">Error: {item.lastError.substring(0, 30)}...</div>
                  )}
                </div>
                <div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${item.action === 'insert' ? 'bg-green/10 text-green' : 'bg-blue/10 text-blue'}`}>
                    {item.action === 'insert' ? 'Nuevo' : 'Editado'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
