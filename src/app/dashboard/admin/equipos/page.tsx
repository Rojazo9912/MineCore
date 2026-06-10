import { createClient } from '@/lib/supabase/server';
import { EquiposClient, type EquipmentRow } from './EquiposClient';

export default async function AdminEquiposPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('equipment').select('*').order('code');
  if (error) console.error('[Admin/Equipos] Supabase error:', error.message);

  const fleet: EquipmentRow[] = (data ?? []).map((r) => ({
    id: String(r.id),
    code: String(r.code),
    name: String(r.name),
    type: String(r.type ?? 'otro'),
    brand: String(r.brand ?? '—'),
    model: String(r.model ?? '—'),
    status: String(r.status ?? 'standby'),
    year: r.year ? Number(r.year) : null,
  }));

  return (
    <div className="animate-fadein">
      <EquiposClient fleet={fleet} />
    </div>
  );
}
