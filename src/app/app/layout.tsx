'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isOffline, setIsOffline] = useState(false);
  const [pendingSync, setPendingSync] = useState(0);

  useEffect(() => {
    // Offline detection
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    // Check initial
    setIsOffline(!navigator.onLine);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Poll local DB for pending sync items
    const updateSyncCount = async () => {
      const { getPendingSyncCount } = await import('@/lib/db/local');
      const count = await getPendingSyncCount();
      setPendingSync(count);
    };

    updateSyncCount();
    const interval = setInterval(updateSyncCount, 2000);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  // No nav on login page
  if (pathname === '/app') {
    return <>{children}</>;
  }

  return (
    <div className="mobile-shell">
      {/* Offline banner */}
      {isOffline && (
        <div className="offline-banner">
          <span>⚠️</span> Sin conexión — Modo Offline activo
        </div>
      )}

      {/* Main content area */}
      <main className="mobile-content">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <Link href="/app/turno" className={`bottom-nav-item ${pathname === '/app/turno' ? 'active' : ''}`}>
          <span className="text-xl">🏠</span>
          <span className="text-[10px] mt-1 font-semibold">Mi Turno</span>
        </Link>
        <Link href="/app/reporte" className={`bottom-nav-item ${pathname === '/app/reporte' ? 'active' : ''}`}>
          <span className="text-xl">📋</span>
          <span className="text-[10px] mt-1 font-semibold">Reporte</span>
        </Link>
        <Link href="/app/explosivos" className={`bottom-nav-item ${pathname === '/app/explosivos' ? 'active' : ''}`}>
          <span className="text-xl">💥</span>
          <span className="text-[10px] mt-1 font-semibold">Explosivos</span>
        </Link>
        <Link href="/app/checklist" className={`bottom-nav-item ${pathname === '/app/checklist' ? 'active' : ''}`}>
          <span className="text-xl">🦺</span>
          <span className="text-[10px] mt-1 font-semibold">Checklist</span>
        </Link>
        <Link href="/app/sync" className={`bottom-nav-item ${pathname === '/app/sync' ? 'active' : ''}`} style={{ position: 'relative' }}>
          <span className="text-xl">🔄</span>
          <span className="text-[10px] mt-1 font-semibold">Sync</span>
          {pendingSync > 0 && (
            <span className="absolute top-1 right-2 bg-danger text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
              {pendingSync}
            </span>
          )}
        </Link>
      </nav>

      <style>{`
        .mobile-shell {
          display: flex;
          flex-direction: column;
          height: 100dvh; /* Dynamic viewport height for mobile */
          background-color: var(--bg-base);
          overflow: hidden;
        }

        .offline-banner {
          background-color: var(--brand-primary);
          color: var(--bg-base);
          padding: 8px 16px;
          font-size: 12px;
          font-weight: 700;
          text-align: center;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 6px;
          z-index: 50;
        }

        .mobile-content {
          flex: 1;
          overflow-y: auto;
          padding-bottom: 80px; /* Space for bottom nav */
          -webkit-overflow-scrolling: touch;
        }

        .bottom-nav {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          height: 64px;
          background: rgba(17, 19, 24, 0.95);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border-top: 1px solid var(--bg-border);
          display: flex;
          justify-content: space-around;
          align-items: center;
          z-index: 40;
          padding-bottom: env(safe-area-inset-bottom); /* iOS safe area */
        }

        .bottom-nav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          flex: 1;
          height: 100%;
          color: var(--text-muted);
          text-decoration: none;
          transition: color 0.2s;
        }

        .bottom-nav-item.active {
          color: var(--brand-primary);
        }
      `}</style>
    </div>
  );
}
