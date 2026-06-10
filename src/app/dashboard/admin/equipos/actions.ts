'use server'

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

const STATUS_CYCLE = ['operativo', 'mantenimiento', 'detenido', 'standby'] as const;

function buildEquipmentPayload(formData: FormData) {
  return {
    code: String(formData.get('code') ?? '').trim().toUpperCase(),
    name: String(formData.get('name') ?? '').trim(),
    type: String(formData.get('type') ?? 'otro'),
    brand: String(formData.get('brand') ?? '').trim() || null,
    model: String(formData.get('model') ?? '').trim() || null,
    year: formData.get('year') ? Number(formData.get('year')) : null,
    status: String(formData.get('status') ?? 'standby'),
  };
}

export async function createEquipment(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from('equipment').insert(buildEquipmentPayload(formData));
  if (error) throw new Error(error.message);
  revalidatePath('/dashboard/admin/equipos');
}

export async function updateEquipment(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get('id') ?? '');
  if (!id) throw new Error('ID requerido');
  const { error } = await supabase.from('equipment')
    .update(buildEquipmentPayload(formData))
    .eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/dashboard/admin/equipos');
}

export async function cycleEquipmentStatus(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get('id') ?? '');
  const current = String(formData.get('status') ?? 'standby');
  if (!id) throw new Error('ID requerido');
  const idx = STATUS_CYCLE.indexOf(current as typeof STATUS_CYCLE[number]);
  const next = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
  const { error } = await supabase.from('equipment').update({ status: next }).eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/dashboard/admin/equipos');
}
