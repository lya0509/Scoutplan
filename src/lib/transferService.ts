// Servicio de Paso de Unidad (Fase A2 · Pasos).
// Máquina de estados: propuesto -> aceptado | cancelado ; aceptado -> anulado.
// Regla ASV: Jefatura propone el pase, Scouter de destino acepta, y queda trazabilidad
// completa en member_trajectories y unit_transfers.

import { supabase } from './supabaseClient';
import { Unit } from '../types/progression';

export type TransferStatus = 'propuesto' | 'aceptado' | 'cancelado' | 'anulado';

export interface UnitTransfer {
  id: string;
  profile_id: string;
  group_name: string;
  from_unit: string;
  to_unit: string;
  status: TransferStatus;
  ceremony_date?: string | null;
  proposed_by?: string | null;
  accepted_by?: string | null;
  reason?: string | null;
  created_at: string;
  updated_at: string;
}

export const transferService = {
  /** Lista pases de unidad del grupo (opcionalmente filtrados por estado). */
  async getGroupTransfers(groupName: string, status?: TransferStatus): Promise<UnitTransfer[]> {
    let q = supabase
      .from('unit_transfers')
      .select('*')
      .eq('group_name', groupName)
      .order('created_at', { ascending: false });

    if (status) q = q.eq('status', status);
    const { data, error } = await q;
    if (error) throw error;
    return (data || []) as UnitTransfer[];
  },

  /** Jefatura propone un pase de unidad (estado inicial: 'propuesto'). */
  async proposeTransfer(params: {
    profileId: string;
    groupName: string;
    fromUnit: Unit;
    toUnit: Unit;
    proposedBy: string;
    ceremonyDate?: string | null;
    reason?: string;
  }): Promise<UnitTransfer> {
    const { data, error } = await supabase
      .from('unit_transfers')
      .insert({
        profile_id: params.profileId,
        group_name: params.groupName,
        from_unit: params.fromUnit,
        to_unit: params.toUnit,
        status: 'propuesto',
        ceremony_date: params.ceremonyDate || null,
        proposed_by: params.proposedBy,
        reason: params.reason || null,
      })
      .select()
      .single();

    if (error || !data) throw error || new Error('No se pudo proponer el paso de unidad.');
    return data as UnitTransfer;
  },

  /** Scouter de destino acepta el pase: cierra trayectoria anterior, abre nueva y actualiza profiles.unit. */
  async acceptTransfer(transferId: string, acceptedBy: string): Promise<UnitTransfer> {
    const { data: transfer, error: fetchErr } = await supabase
      .from('unit_transfers')
      .select('*')
      .eq('id', transferId)
      .single();

    if (fetchErr || !transfer) throw fetchErr || new Error('Pase no encontrado.');
    if (transfer.status !== 'propuesto') {
      throw new Error('Solo se pueden aceptar pases en estado propuesto.');
    }

    const today = new Date().toISOString().slice(0, 10);

    // 1. Marcar pase como aceptado
    const { data: updated, error: updErr } = await supabase
      .from('unit_transfers')
      .update({
        status: 'aceptado',
        accepted_by: acceptedBy,
        updated_at: new Date().toISOString(),
      })
      .eq('id', transferId)
      .select()
      .single();

    if (updErr || !updated) throw updErr || new Error('No se pudo aceptar el pase.');

    // 2. Cerrar trayectoria activa anterior en member_trajectories
    await supabase
      .from('member_trajectories')
      .update({ ended_at: today })
      .eq('profile_id', transfer.profile_id)
      .eq('unit', transfer.from_unit)
      .is('ended_at', null);

    // 3. Abrir nueva trayectoria en unidad de destino
    await supabase.from('member_trajectories').insert({
      profile_id: transfer.profile_id,
      group_name: transfer.group_name,
      unit: transfer.to_unit,
      role: 'scout',
      status: 'activo',
      started_at: transfer.ceremony_date || today,
      reason: transfer.reason || `Pase de ${transfer.from_unit} a ${transfer.to_unit}`,
      created_by: acceptedBy,
    });

    // 4. Sincronizar unidad actual en profiles
    await supabase
      .from('profiles')
      .update({ unit: transfer.to_unit, updated_at: new Date().toISOString() })
      .eq('id', transfer.profile_id);

    return updated as UnitTransfer;
  },

  /** Jefatura cancela un pase que aún no ha sido aceptado. */
  async cancelTransfer(transferId: string, reason?: string): Promise<UnitTransfer> {
    const { data, error } = await supabase
      .from('unit_transfers')
      .update({
        status: 'cancelado',
        reason: reason || 'Cancelado por Jefatura antes de aceptación',
        updated_at: new Date().toISOString(),
      })
      .eq('id', transferId)
      .eq('status', 'propuesto')
      .select()
      .single();

    if (error || !data) throw error || new Error('No se pudo cancelar el pase.');
    return data as UnitTransfer;
  },

  /**
   * Jefatura anula un pase equivocado ya aceptado:
   * - Queda marcado como 'anulado' en el registro de Jefatura.
   * - Se oculta de «Mis caminos» del joven y se devuelve su unidad original.
   */
  async annulTransfer(transferId: string, reason: string): Promise<UnitTransfer> {
    const { data: transfer, error: fetchErr } = await supabase
      .from('unit_transfers')
      .select('*')
      .eq('id', transferId)
      .single();

    if (fetchErr || !transfer) throw fetchErr || new Error('Pase no encontrado.');
    if (transfer.status !== 'aceptado') {
      throw new Error('Solo se pueden anular pases ya aceptados.');
    }

    const { data: updated, error: updErr } = await supabase
      .from('unit_transfers')
      .update({
        status: 'anulado',
        reason: reason || 'Anulado por Jefatura',
        updated_at: new Date().toISOString(),
      })
      .eq('id', transferId)
      .select()
      .single();

    if (updErr || !updated) throw updErr || new Error('No se pudo anular el pase.');

    // Marcar trayectoria errónea como 'anulado' y restaurar unidad en profiles
    await supabase
      .from('member_trajectories')
      .update({ status: 'anulado', reason: reason || 'Pase anulado por Jefatura' })
      .eq('profile_id', transfer.profile_id)
      .eq('unit', transfer.to_unit)
      .is('ended_at', null);

    await supabase
      .from('profiles')
      .update({ unit: transfer.from_unit, updated_at: new Date().toISOString() })
      .eq('id', transfer.profile_id);

    return updated as UnitTransfer;
  },
};
