'use client';

import Link from 'next/link';

export default function PwaTurnoPage() {
  return (
    <div className="p-4 animate-fadein">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-primary mb-1">Mi Turno</h1>
        <p className="text-sm text-muted">Lunes, 08 Junio 2026</p>
      </header>

      {/* User & Assignment Card */}
      <div className="bg-surface border border-solid border-border rounded-xl p-4 mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-primary opacity-5 rounded-bl-full" />
        
        <div className="flex items-center gap-4 mb-4 relative z-10">
          <div className="w-14 h-14 rounded-full bg-elevated border border-solid border-border flex items-center justify-center font-bold text-xl text-primary shadow-md">
            RM
          </div>
          <div>
            <div className="font-bold text-lg">R. Mamani</div>
            <div className="text-sm text-muted">Jefe de Frente</div>
          </div>
        </div>

        <div className="bg-base rounded-lg p-3 border border-solid border-border flex justify-between items-center relative z-10">
          <div>
            <div className="text-xs text-muted mb-1">Asignación actual</div>
            <div className="font-bold text-primary">NV-300 Norte</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-muted mb-1">Turno</div>
            <div className="font-semibold">Turno A</div>
          </div>
        </div>
      </div>

      <h2 className="text-sm font-bold text-muted uppercase tracking-wider mb-3">Estado de Tareas</h2>
      
      {/* Task Status Grid */}
      <div className="flex flex-col gap-3 mb-8">
        <Link href="/app/checklist" className="bg-surface border border-solid border-border rounded-xl p-4 flex items-center justify-between active:scale-[0.98] transition-transform">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-success/10 text-green flex items-center justify-center text-xl">
              ✓
            </div>
            <div>
              <div className="font-bold text-sm">Checklist Pre-Uso</div>
              <div className="text-xs text-muted">Completado: Jumbo JUM-01</div>
            </div>
          </div>
          <span className="text-muted">→</span>
        </Link>

        <Link href="/app/explosivos" className="bg-surface border border-solid border-border rounded-xl p-4 flex items-center justify-between active:scale-[0.98] transition-transform">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-warning/10 text-amber flex items-center justify-center text-xl">
              ⏱️
            </div>
            <div>
              <div className="font-bold text-sm">Control Explosivos</div>
              <div className="text-xs text-muted">Pendiente registrar consumo</div>
            </div>
          </div>
          <span className="text-amber font-bold">!</span>
        </Link>

        <Link href="/app/reporte" className="bg-surface border border-solid border-primary/50 rounded-xl p-4 flex items-center justify-between active:scale-[0.98] transition-transform shadow-[0_0_15px_rgba(245,158,11,0.1)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xl">
              📋
            </div>
            <div>
              <div className="font-bold text-sm text-primary">Reporte de Frente</div>
              <div className="text-xs text-muted">No iniciado</div>
            </div>
          </div>
          <span className="text-primary font-bold">Iniciar</span>
        </Link>
      </div>

      {/* Quick Actions */}
      <h2 className="text-sm font-bold text-muted uppercase tracking-wider mb-3">Acciones Rápidas</h2>
      <div className="grid grid-cols-2 gap-3 mb-6" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <button className="bg-surface border border-solid border-border rounded-xl p-4 flex flex-col items-center justify-center gap-2 active:bg-subtle transition-colors">
          <span className="text-2xl">⚠️</span>
          <span className="text-xs font-semibold text-center">Registrar<br/>Detención</span>
        </button>
        <button className="bg-surface border border-solid border-border rounded-xl p-4 flex flex-col items-center justify-center gap-2 active:bg-subtle transition-colors">
          <span className="text-2xl">🚨</span>
          <span className="text-xs font-semibold text-center text-red">Reportar<br/>Incidente</span>
        </button>
      </div>

      <div className="bg-info/10 border border-solid border-info/30 rounded-xl p-4 flex items-start gap-3">
        <span className="text-xl">ℹ️</span>
        <div className="text-xs text-secondary leading-relaxed">
          Recuerda sincronizar tus datos (pestaña Sync) antes de salir de las instalaciones o al detectar conexión Wi-Fi en los refugios.
        </div>
      </div>
    </div>
  );
}
