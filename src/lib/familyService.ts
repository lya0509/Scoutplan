// Servicio de Familia (Representante <-> Hijos) y Trayectorias (Fase A1 · Cimientos).
// Permite a un representante gestionar varios hijos sin correo propio (Manada/Tropa)
// y consultar el historial de trayectorias ("Mis caminos").

import { supabase } from './supabaseClient';
import { Profile, Unit } from '../types/progression';

export interface FamilyLink {
  id: string;
  guardian_profile_id: string;
  child_profile_id: string;
  relationship: 'madre' | 'padre' | 'tutor';
  active: boolean;
  ceded_at?: string | null;
  created_at: string;
  child?: Profile;
}

export interface MemberTrajectory {
  id: string;
  profile_id: string;
  group_name: string;
  unit: string | null;
  role: string;
  status: 'activo' | 'en_pausa' | 'retirado' | 'comunidad_activa' | 'anulado';
  started_at: string;
  ended_at?: string | null;
  reason?: string | null;
  created_at: string;
}

export interface AddChildInput {
  guardianProfileId: string;
  name: string;
  birth_date: string;
  sex: 'M' | 'F';
  unit: Extract<Unit, 'manada' | 'tropa' | 'caminantes' | 'clan'>;
  group_name: string;
  region?: string | null;
  district?: string | null;
  relationship?: 'madre' | 'padre' | 'tutor';
}

export const familyService = {
  /** Lista los hijos activos vinculados a la cuenta del representante. */
  async getMyChildren(guardianProfileId: string): Promise<FamilyLink[]> {
    const { data, error } = await supabase
      .from('family_links')
      .select('*, child:profiles!family_links_child_profile_id_fkey(*)')
      .eq('guardian_profile_id', guardianProfileId)
      .eq('active', true)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return (data || []) as FamilyLink[];
  },

  /**
   * Crea un perfil de hijo sin cuenta de login propia (`auth_user_id = null`),
   * lo enlaza en `family_links` y abre su primera trayectoria en `member_trajectories`.
   */
  async addChildProfile(input: AddChildInput): Promise<{ child: Profile; link: FamilyLink }> {
    const { data: child, error: childErr } = await supabase
      .from('profiles')
      .insert({
        name: input.name.trim(),
        birth_date: input.birth_date,
        sex: input.sex,
        role: 'scout',
        unit: input.unit,
        group_name: input.group_name,
        region: input.region || 'miranda',
        district: input.district || 'guarenas_guatire',
        auth_user_id: null,
        account_status: 'pending',
      })
      .select()
      .single();

    if (childErr || !child) throw childErr || new Error('No se pudo crear el perfil del hijo.');

    const { data: link, error: linkErr } = await supabase
      .from('family_links')
      .insert({
        guardian_profile_id: input.guardianProfileId,
        child_profile_id: child.id,
        relationship: input.relationship || 'tutor',
        active: true,
      })
      .select()
      .single();

    if (linkErr || !link) throw linkErr || new Error('No se pudo vincular el hijo con el representante.');

    return { child: child as Profile, link: link as FamilyLink };
  },

  /** Historial de trayectorias de una persona (oculta los pases anulados al joven). */
  async getTrajectories(profileId: string, includeAnnulled = false): Promise<MemberTrajectory[]> {
    let q = supabase
      .from('member_trajectories')
      .select('*')
      .eq('profile_id', profileId)
      .order('started_at', { ascending: false });

    if (!includeAnnulled) {
      q = q.neq('status', 'anulado');
    }

    const { data, error } = await q;
    if (error) throw error;
    return (data || []) as MemberTrajectory[];
  },
};
