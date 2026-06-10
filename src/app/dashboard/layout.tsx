'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const navItems = [
  { href: '/dashboard', icon: '📊', label: 'Overview' },
  { href: '/dashboard/mapa', icon: '🗺️', label: 'Mapa de Zonas' },
  { href: '/dashboard/frentes', icon: '⛏️', label: 'Frentes' },
  { href: '/dashboard/explosivos', icon: '💥', label: 'Explosivos' },
  { href: '/dashboard/maquinaria', icon: '🚜', label: 'Maquinaria' },
  { href: '/dashboard/combustible', icon: '⛽', label: 'Combustible' },
  { href: '/dashboard/hse', icon: '🦺', label: 'Seguridad HSE' },
  { href: '/dashboard/reportes', icon: '📋', label: 'Reportes', badge: 3 },
  { href: '/dashboard/alertas', icon: '🔔', label: 'Alertas', badge: 7 },
];

const adminItems = [
  { href: '/dashboard/admin/usuarios', icon: '👥', label: 'Usuarios' },
  { href: '/dashboard/admin/proyectos', icon: '🏗️', label: 'Proyectos' },
  { href: '/dashboard/admin/equipos', icon: '⚙️', label: 'Equipos' },
  { href: '/dashboard/admin/mapa-editor', icon: '🖊️', label: 'Editor de Mapa' },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [syncStatus] = useState<'online' | 'pending' | 'offline'>('online');
  const [reportsCount, setReportsCount] = useState<number | null>(null);
  const [alertsCount, setAlertsCount] = useState<number | null>(null);

  useEffect(() => {
    const supabase = createClient();

    async function fetchCounts() {
      try {
        // Consultar reportes con estado 'enviado' (pendientes de revisión)
        const { count: repCount } = await supabase
          .from('front_reports')
          .select('*', { count: 'exact', head: true })
          .eq('status', 'enviado');

        if (repCount !== null) {
          setReportsCount(repCount);
        }

        // Consultar logs de alertas no leídas
        const { count: alCount } = await supabase
          .from('alert_log')
          .select('*', { count: 'exact', head: true })
          .is('read_at', null);

        if (alCount !== null) {
          setAlertsCount(alCount);
        }
      } catch (err) {
        console.error('Error fetching dynamic counts:', err);
      }
    }

    fetchCounts();
    const interval = setInterval(fetchCounts, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app-shell">
      {/* SIDEBAR */}
      <aside className="sidebar" id="app-sidebar" role="navigation" aria-label="Navegación principal">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">⛏️</div>
          <div className="sidebar-logo-text">
            <span className="sidebar-logo-name">MineCore</span>
            <span className="sidebar-logo-sub">Mina El Sol S.A.</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          <span className="sidebar-section-label">Operaciones</span>

          {navItems.map((item) => {
            let badgeValue = item.badge;
            if (item.label === 'Reportes') badgeValue = reportsCount !== null ? reportsCount : 0;
            if (item.label === 'Alertas') badgeValue = alertsCount !== null ? alertsCount : 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                id={`nav-${item.label.toLowerCase().replace(/\s/g, '-')}`}
                className={`nav-item ${pathname === item.href ? 'active' : ''}`}
              >
                <span className="nav-item-icon" aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
                {badgeValue && badgeValue > 0 ? (
                  <span className="nav-badge" aria-label={`${badgeValue} pendientes`}>
                    {badgeValue}
                  </span>
                ) : null}
              </Link>
            );
          })}

          <span className="sidebar-section-label" style={{ marginTop: 'var(--space-4)' }}>
            Administración
          </span>

          {adminItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              id={`nav-admin-${item.label.toLowerCase().replace(/\s/g, '-')}`}
              className={`nav-item ${pathname === item.href ? 'active' : ''}`}
            >
              <span className="nav-item-icon" aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">JR</div>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">Juan Ríos</span>
              <span className="sidebar-user-role">Gerente de Operaciones</span>
            </div>
            <button className="btn btn-ghost btn-icon" id="btn-logout" title="Cerrar sesión" aria-label="Cerrar sesión">
              ↩
            </button>
          </div>
        </div>
      </aside>

      {/* TOPBAR */}
      <header className="topbar" role="banner">
        <div className="topbar-breadcrumb" aria-label="Breadcrumb">
          <span>MineCore</span>
          <span style={{ color: 'var(--bg-border)' }}>/</span>
          <span style={{ color: 'var(--text-primary)' }}>Dashboard</span>
        </div>

        <div className="topbar-actions">
          {/* Sync indicator */}
          <div
            className="sync-indicator"
            title={
              syncStatus === 'online' ? 'Sincronizado' :
              syncStatus === 'pending' ? '3 registros pendientes' :
              'Sin conexión'
            }
            role="status"
            aria-live="polite"
          >
            <span
              className={`sync-dot ${syncStatus === 'online' ? '' : syncStatus}`}
            />
            <span>
              {syncStatus === 'online' && 'Sincronizado'}
              {syncStatus === 'pending' && '3 pendientes'}
              {syncStatus === 'offline' && 'Sin conexión'}
            </span>
          </div>

          {/* Date */}
          <span className="text-xs text-muted">
            {new Date().toLocaleDateString('es-ES', {
              weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
            })}
          </span>

          {/* Alert bell */}
          <button
            className="btn btn-ghost btn-icon"
            id="btn-alerts"
            title="Alertas activas"
            aria-label="Ver alertas (7 activas)"
            style={{ position: 'relative' }}
          >
            🔔
            <span style={{
              position: 'absolute', top: '4px', right: '4px',
              width: '8px', height: '8px', background: 'var(--status-danger)',
              borderRadius: '50%', border: '2px solid var(--bg-base)'
            }} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="main-content" id="main-content" role="main">
        {children}
      </main>

      <style>{`
        .sidebar-user {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }

        .sidebar-avatar {
          width: 34px;
          height: 34px;
          background: linear-gradient(135deg, var(--brand-primary), var(--brand-accent));
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: var(--text-xs);
          font-weight: var(--font-bold);
          color: white;
          flex-shrink: 0;
          letter-spacing: 0;
        }

        .sidebar-user-info {
          flex: 1;
          overflow: hidden;
        }

        .sidebar-user-name {
          display: block;
          font-size: var(--text-sm);
          font-weight: var(--font-semibold);
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sidebar-user-role {
          display: block;
          font-size: var(--text-xs);
          color: var(--text-muted);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      `}</style>
    </div>
  );
}
