import { createClient } from '@/lib/supabase/server';
import { ProyectosClient, type ProjectRow } from './ProyectosClient';

export default async function AdminProyectosPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('projects')
    .select('*, sectors(*, fronts(*))')
    .order('name');
  if (error) console.error('[Admin/Proyectos] Supabase error:', error.message);

  const projects: ProjectRow[] = (data ?? []).map((p) => ({
    id: String(p.id),
    name: String(p.name),
    code: String(p.code),
    type: String(p.type ?? ''),
    location: String(p.location ?? '—'),
    isActive: p.is_active !== false,
    sectors: ((p.sectors ?? []) as Record<string, unknown>[]).map((s) => ({
      id: String(s.id),
      name: String(s.name),
      code: String(s.code),
      fronts: ((s.fronts ?? []) as Record<string, unknown>[]).map((f) => ({
        id: String(f.id),
        name: String(f.name),
        code: String(f.code),
        type: String(f.type ?? 'avance'),
        isActive: f.is_active !== false,
        targetMeters: Number(f.target_meters_day) || 0,
      })),
    })),
  }));

  return (
    <div className="animate-fadein">
      <ProyectosClient projects={projects} />
    </div>
  );
}
