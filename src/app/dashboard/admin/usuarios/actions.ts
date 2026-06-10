'use server'

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function createUser(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from('profiles').insert({
    full_name: String(formData.get('full_name') ?? '').trim(),
    role: String(formData.get('role') ?? 'operador'),
    phone: String(formData.get('phone') ?? '').trim() || null,
    is_active: true,
  });
  if (error) throw new Error(error.message);
  revalidatePath('/dashboard/admin/usuarios');
}

export async function updateUser(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get('id') ?? '');
  if (!id) throw new Error('ID requerido');
  const { error } = await supabase.from('profiles').update({
    full_name: String(formData.get('full_name') ?? '').trim(),
    role: String(formData.get('role') ?? 'operador'),
    phone: String(formData.get('phone') ?? '').trim() || null,
  }).eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/dashboard/admin/usuarios');
}

export async function toggleUserActive(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get('id') ?? '');
  const isActive = formData.get('is_active') === 'true';
  if (!id) throw new Error('ID requerido');
  const { error } = await supabase.from('profiles')
    .update({ is_active: !isActive })
    .eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/dashboard/admin/usuarios');
}
