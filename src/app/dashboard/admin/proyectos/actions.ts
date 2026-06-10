'use server'

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

const PATH = '/dashboard/admin/proyectos';

// ── Projects ──────────────────────────────────────────────────────────────────

export async function createProject(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from('projects').insert({
    name: String(formData.get('name') ?? '').trim(),
    code: String(formData.get('code') ?? '').trim().toUpperCase(),
    type: String(formData.get('type') ?? 'subterranea'),
    location: String(formData.get('location') ?? '').trim() || null,
    is_active: true,
  });
  if (error) throw new Error(error.message);
  revalidatePath(PATH);
}

export async function updateProject(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get('id') ?? '');
  if (!id) throw new Error('ID requerido');
  const { error } = await supabase.from('projects').update({
    name: String(formData.get('name') ?? '').trim(),
    code: String(formData.get('code') ?? '').trim().toUpperCase(),
    type: String(formData.get('type') ?? 'subterranea'),
    location: String(formData.get('location') ?? '').trim() || null,
    is_active: formData.get('is_active') === 'true',
  }).eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath(PATH);
}

// ── Sectors ───────────────────────────────────────────────────────────────────

export async function createSector(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from('sectors').insert({
    name: String(formData.get('name') ?? '').trim(),
    code: String(formData.get('code') ?? '').trim().toUpperCase(),
    project_id: String(formData.get('project_id') ?? ''),
  });
  if (error) throw new Error(error.message);
  revalidatePath(PATH);
}

export async function updateSector(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get('id') ?? '');
  if (!id) throw new Error('ID requerido');
  const { error } = await supabase.from('sectors').update({
    name: String(formData.get('name') ?? '').trim(),
    code: String(formData.get('code') ?? '').trim().toUpperCase(),
  }).eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath(PATH);
}

// ── Fronts ────────────────────────────────────────────────────────────────────

export async function createFront(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from('fronts').insert({
    name: String(formData.get('name') ?? '').trim(),
    code: String(formData.get('code') ?? '').trim().toUpperCase(),
    type: String(formData.get('type') ?? 'avance'),
    sector_id: String(formData.get('sector_id') ?? ''),
    target_meters_day: Number(formData.get('target_meters_day')) || 0,
    is_active: true,
  });
  if (error) throw new Error(error.message);
  revalidatePath(PATH);
}

export async function updateFront(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get('id') ?? '');
  if (!id) throw new Error('ID requerido');
  const { error } = await supabase.from('fronts').update({
    name: String(formData.get('name') ?? '').trim(),
    code: String(formData.get('code') ?? '').trim().toUpperCase(),
    type: String(formData.get('type') ?? 'avance'),
    target_meters_day: Number(formData.get('target_meters_day')) || 0,
    is_active: formData.get('is_active') === 'true',
  }).eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath(PATH);
}
