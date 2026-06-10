import { createClient } from '@/lib/supabase/server';
import { UsuariosClient, type UserRow } from './UsuariosClient';

function formatDate(ts: string | null | undefined): string {
  if (!ts) return 'Nunca';
  try {
    return new Date(ts).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return String(ts); }
}

export default async function AdminUsuariosPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('profiles').select('*').order('full_name');
  if (error) console.error('[Admin/Usuarios] Supabase error:', error.message);

  const users: UserRow[] = (data ?? []).map((r) => ({
    id: String(r.id),
    name: String(r.full_name ?? '—'),
    role: String(r.role ?? 'operador'),
    phone: String(r.phone ?? '—'),
    isActive: r.is_active !== false,
    lastLogin: formatDate(r.last_login),
  }));

  return (
    <div className="animate-fadein">
      <UsuariosClient users={users} />
    </div>
  );
}
