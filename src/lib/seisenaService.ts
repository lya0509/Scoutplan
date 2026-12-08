// Servicio de Seisenas de Manada (Fase A3 · Manada).
// Reglas ASV: colores libres, tope 6 flexible (allow_overflow), solo niños / solo niñas / mixta,
// y seisenero/a elegido por la Scouter de Manada.

import { supabase } from './supabaseClient';
import { Profile } from '../types/progression';

export type SeisenaKind = 'ninos' | 'ninas' | 'mixta';

export interface ManadaSeisena {
  id: string;
  group_name: string;
  name: string;
  color_hex: string;
  kind: SeisenaKind;
  max_members: number;
  allow_overflow: boolean;
  seisenero_profile_id?: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SeisenaMember {
  id: string;
  seisena_id: string;
  profile_id: string;
  joined_at: string;
  left_at?: string | null;
  profile?: Profile;
}

export const seisenaService = {
  async listByGroup(groupName: string): Promise<ManadaSeisena[]> {
    const { data, error } = await supabase
      .from('manada_seisenas')
      .select('*')
      .eq('group_name', groupName)
      .eq('active', true)
      .order('name', { ascending: true });
    if (error) throw error;
    return (data || []) as ManadaSeisena[];
  },

  async createSeisena(params: {
    groupName: string;
    name: string;
    colorHex: string;
    kind: SeisenaKind;
    maxMembers?: number;
    allowOverflow?: boolean;
    createdBy?: string;
  }): Promise<ManadaSeisena> {
    const { data, error } = await supabase
      .from('manada_seisenas')
      .insert({
        group_name: params.groupName,
        name: params.name.trim(),
        color_hex: params.colorHex,
        kind: params.kind,
        max_members: params.maxMembers ?? 6,
        allow_overflow: !!params.allowOverflow,
        created_by: params.createdBy || null,
      })
      .select()
      .single();
    if (error || !data) throw error || new Error('No se pudo crear la seisena.');
    return data as ManadaSeisena;
  },

  async assignLobato(seisenaId: string, profileId: string): Promise<SeisenaMember> {
    const today = new Date().toISOString().slice(0, 10);
    // Cerrar pertenencia previa si el lobato estaba en otra seisena
    await supabase
      .from('manada_seisena_members')
      .update({ left_at: today })
      .eq('profile_id', profileId)
      .is('left_at', null);

    const { data, error } = await supabase
      .from('manada_seisena_members')
      .insert({ seisena_id: seisenaId, profile_id: profileId, joined_at: today })
      .select()
      .single();
    if (error || !data) throw error || new Error('No se pudo asignar el lobato a la seisena.');
    return data as SeisenaMember;
  },

  async setSeisenero(seisenaId: string, profileId: string | null): Promise<ManadaSeisena> {
    const { data, error } = await supabase
      .from('manada_seisenas')
      .update({ seisenero_profile_id: profileId, updated_at: new Date().toISOString() })
      .eq('id', seisenaId)
      .select()
      .single();
    if (error || !data) throw error || new Error('No se pudo actualizar el seisenero/a.');
    return data as ManadaSeisena;
  },
};
