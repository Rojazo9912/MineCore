import { createClient } from '@/lib/supabase/server';

type AlertRow = {
  id: string;
  title: string;
  body: string;
  severity: string;
  entityType: string;
  sentAt: string;
  isRead: boolean;
};

const severityStyles: Record<string, string> = {
  critica: 'danger',
  warning: 'warning',
  info: 'info',
};

const severityIcons: Record<string, string> = {
  critica: '🚨',
  warning: '⚠️',
  info: 'ℹ️',
};

function formatTime(ts: string | null | undefined): string {
  if (!ts) return '—';
  try {
    return new Date(ts).toLocaleString('es-PE', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
    });
  } catch { return String(ts); }
}

export default async function AlertasPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('alert_log')
    .select('*')
    .order('sent_at', { ascending: false })
    .limit(100);

  if (error) console.error('[Alertas] Supabase error:', error.message);

  const alerts: AlertRow[] = (data ?? []).map((r) => ({
    id: String(r.id),
    title: String(r.title ?? 'Sin título'),
    body: String(r.body ?? ''),
    severity: String(r.severity ?? 'info'),
    entityType: String(r.entity_type ?? '—'),
    sentAt: formatTime(r.sent_at),
    isRead: !!r.read_at,
  }));

  const unread = alerts.filter(a => !a.isRead).length;
  const critical = alerts.filter(a => a.severity === 'critica').length;

  const kpis = [
    { label: 'Sin Leer', value: String(unread), color: unread > 0 ? 'red' : 'green', icon: '🔔' },
    { label: 'Críticas', value: String(critical), color: critical > 0 ? 'red' : 'green', icon: '🚨' },
    { label: 'Advertencias', value: String(alerts.filter(a => a.severity === 'warning').length), color: 'amber', icon: '⚠️' },
    { label: 'Total del Día', value: String(alerts.length), color: 'blue', icon: '📋' },
  ];

  return (
    <div className="animate-fadein">
      <div className="page-header">
        <div>
          <h1 className="page-title">Centro de Alertas</h1>
          <p className="page-subtitle">Notificaciones operativas y alertas de seguridad</p>
        </div>
        <div className="page-actions">
          {unread > 0 && (
            <span className="badge danger">{unread} sin leer</span>
          )}
          <button className="btn btn-secondary btn-sm" id="btn-mark-all-read">
            ✓ Marcar todas como leídas
          </button>
        </div>
      </div>

      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        {kpis.map((kpi, idx) => (
          <div key={idx} className={`kpi-card ${kpi.color}`}>
            <div className="kpi-label">{kpi.label}</div>
            <div className="kpi-value">{kpi.value}</div>
            <div className="kpi-icon" aria-hidden="true">{kpi.icon}</div>
          </div>
        ))}
      </div>

      <div className="card mt-6">
        <div className="card-header">
          <span className="card-title">Historial de Alertas</span>
        </div>

        {alerts.length === 0 ? (
          <div className="empty-state-green p-12 text-center">
            <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-3)' }}>✅</div>
            <div style={{ fontWeight: 'var(--font-semibold)', color: 'var(--status-active)', marginBottom: 'var(--space-1)' }}>
              Sin alertas activas
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              El sistema no ha generado alertas operativas para el período actual.
            </div>
          </div>
        ) : (
          <div className="flex-col gap-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`flex items-start gap-4 p-4 rounded-xl border border-solid transition-all ${
                  !alert.isRead
                    ? 'bg-subtle border-border shadow-sm'
                    : 'bg-base border-transparent opacity-60'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0 ${
                    alert.severity === 'critica'
                      ? 'bg-danger/20'
                      : alert.severity === 'warning'
                      ? 'bg-warning/20'
                      : 'bg-info/20'
                  }`}
                >
                  {severityIcons[alert.severity] ?? 'ℹ️'}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-bold text-sm text-primary">{alert.title}</span>
                    <span className={`badge ${severityStyles[alert.severity] ?? 'info'}`}>
                      {alert.severity.toUpperCase()}
                    </span>
                    {!alert.isRead && (
                      <span className="badge danger" style={{ fontSize: '0.6rem' }}>NUEVA</span>
                    )}
                  </div>
                  <p className="text-sm text-secondary leading-relaxed">{alert.body}</p>
                  <div className="flex gap-4 mt-2 text-xs text-muted">
                    <span>📅 {alert.sentAt}</span>
                    {alert.entityType !== '—' && <span>🔗 {alert.entityType}</span>}
                  </div>
                </div>

                <div className="flex gap-2 flex-shrink-0">
                  <button className="btn btn-ghost btn-sm">Ver</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
