import { createClient } from '@/lib/supabase/server';
import ReportesTable, { type ReportRow } from './ReportesTable';

function formatDate(d: string | null | undefined): string {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return d;
  }
}

export default async function ReportesPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('front_reports')
    .select('*, fronts(name), profiles(full_name), shifts(name)')
    .order('date', { ascending: false })
    .limit(50);

  if (error) {
    console.error('[Reportes] Supabase error:', error.message);
  }

  const reports: ReportRow[] = (data ?? []).map((r) => ({
    id: String(r.id),
    front: (r.fronts as { name?: string } | null)?.name ?? r.front_id ?? '—',
    shift: (r.shifts as { name?: string } | null)?.name ?? '—',
    date: formatDate(r.date),
    operator: (r.profiles as { full_name?: string } | null)?.full_name ?? '—',
    advance: Number(r.advance_meters) || 0,
    target: Number(r.target_meters) || 0,
    status: String(r.status ?? 'borrador'),
    signed: !!r.signature_data,
    approvedBy: r.approved_by ? String(r.approved_by) : null,
    holes: Number(r.total_holes) || 0,
    charged: Number(r.charged_holes) || 0,
    explosives: '—',
    obs: String(r.observations ?? ''),
  }));

  return (
    <div className="animate-fadein">
      <div className="page-header">
        <div>
          <h1 className="page-title">Historial de Reportes</h1>
          <p className="page-subtitle">Reportes de frente de avance, perforación y voladura</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-sm">📄 Exportar Excel</button>
          <button className="btn btn-primary btn-sm">🖨️ Imprimir Seleccionados</button>
        </div>
      </div>

      <ReportesTable reports={reports} />
    </div>
  );
}
