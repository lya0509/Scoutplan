import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { ArrowRightLeft, CheckCircle2, XCircle, RotateCcw, X } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { transferService, UnitTransfer } from '../lib/transferService';
import { Profile, Unit } from '../types/progression';
import { RADIUS } from '../theme/tokens';
import { Btn } from './ui';

interface Props {
  visible: boolean;
  onClose: () => void;
  /** Joven preseleccionado (cuando Jefatura abre el modal desde el perfil de un scout). */
  targetScout?: Profile | null;
  onChanged?: () => void;
}

const NEXT_UNITS: { id: Extract<Unit, 'manada' | 'tropa' | 'caminantes' | 'clan'>; label: string }[] = [
  { id: 'manada', label: 'Manada' },
  { id: 'tropa', label: 'Tropa' },
  { id: 'caminantes', label: 'Caminantes' },
  { id: 'clan', label: 'Clan' },
];

export function UnitTransferModal({ visible, onClose, targetScout, onChanged }: Props) {
  const { user } = useAuth();
  const { theme, primaryColor } = useTheme();
  const [transfers, setTransfers] = useState<UnitTransfer[]>([]);
  const [loading, setLoading] = useState(false);
  const [toUnit, setToUnit] = useState<Extract<Unit, 'manada' | 'tropa' | 'caminantes' | 'clan'>>('tropa');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isJefatura = user?.role === 'jefe_grupo' || user?.role === 'admin';
  const isScouter = user?.role === 'scouter';

  const load = async () => {
    if (!user?.group_name) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const list = await transferService.getGroupTransfers(user.group_name);
      setTransfers(list);
    } catch (e: any) {
      setErrorMsg(e?.message || 'No se pudieron cargar los pases.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible) load();
  }, [visible]);

  const handlePropose = async () => {
    if (!user?.id || !user.group_name || !targetScout) return;
    setBusyId('propose');
    setErrorMsg(null);
    try {
      await transferService.proposeTransfer({
        profileId: targetScout.id,
        groupName: user.group_name,
        fromUnit: (targetScout.unit || 'manada') as Unit,
        toUnit,
        proposedBy: user.id,
      });
      await load();
      onChanged?.();
    } catch (e: any) {
      setErrorMsg(e?.message || 'No se pudo proponer el pase.');
    } finally {
      setBusyId(null);
    }
  };

  const handleAccept = async (id: string) => {
    if (!user?.id) return;
    setBusyId(id);
    setErrorMsg(null);
    try {
      await transferService.acceptTransfer(id, user.id);
      await load();
      onChanged?.();
    } catch (e: any) {
      setErrorMsg(e?.message || 'No se pudo aceptar el pase.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (id: string) => {
    setBusyId(id);
    setErrorMsg(null);
    try {
      await transferService.cancelTransfer(id);
      await load();
      onChanged?.();
    } catch (e: any) {
      setErrorMsg(e?.message || 'No se pudo cancelar el pase.');
    } finally {
      setBusyId(null);
    }
  };

  const handleAnnul = async (id: string) => {
    setBusyId(id);
    setErrorMsg(null);
    try {
      await transferService.annulTransfer(id, 'Anulado por Jefatura');
      await load();
      onChanged?.();
    } catch (e: any) {
      setErrorMsg(e?.message || 'No se pudo anular el pase.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <ArrowRightLeft size={18} color={theme.accentText} />
              <Text style={[styles.title, { color: theme.text }]}>Pasos de Unidad</Text>
            </View>
            <TouchableOpacity onPress={onClose} accessibilityRole="button">
              <X size={20} color={theme.subText} />
            </TouchableOpacity>
          </View>

          {isJefatura && targetScout && (
            <View style={[styles.proposeBox, { borderColor: theme.border, backgroundColor: theme.bg }]}>
              <Text style={[styles.subTitle, { color: theme.text }]}>
                Proponer pase para {targetScout.name} ({(targetScout.unit || 'manada').toUpperCase()})
              </Text>
              <View style={styles.row}>
                {NEXT_UNITS.map(u => (
                  <TouchableOpacity
                    key={u.id}
                    onPress={() => setToUnit(u.id)}
                    style={[
                      styles.chip,
                      { borderColor: theme.border, backgroundColor: toUnit === u.id ? primaryColor : theme.cardBg },
                    ]}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: toUnit === u.id ? theme.onPrimary : theme.text }}>
                      {u.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Btn
                label="Proponer pase de unidad"
                Icon={ArrowRightLeft}
                onPress={handlePropose}
                loading={busyId === 'propose'}
                block
              />
            </View>
          )}

          {errorMsg && <Text style={styles.err}>{errorMsg}</Text>}

          <ScrollView style={{ maxHeight: 320 }} contentContainerStyle={{ gap: 8, paddingTop: 8 }}>
            {loading ? (
              <ActivityIndicator color={primaryColor} style={{ marginVertical: 20 }} />
            ) : transfers.length === 0 ? (
              <Text style={{ color: theme.subText, textAlign: 'center', paddingVertical: 16 }}>
                No hay pases de unidad registrados en el grupo.
              </Text>
            ) : (
              transfers.map(t => (
                <View key={t.id} style={[styles.item, { borderColor: theme.border, backgroundColor: theme.bg }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.itemTitle, { color: theme.text }]}>
                      {t.from_unit.toUpperCase()} → {t.to_unit.toUpperCase()}
                    </Text>
                    <Text style={{ fontSize: 12, color: theme.subText }}>Estado: {t.status}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {t.status === 'propuesto' && (isScouter || isJefatura) && (
                      <TouchableOpacity onPress={() => handleAccept(t.id)} disabled={busyId === t.id}>
                        <CheckCircle2 size={20} color="#16a34a" />
                      </TouchableOpacity>
                    )}
                    {t.status === 'propuesto' && isJefatura && (
                      <TouchableOpacity onPress={() => handleCancel(t.id)} disabled={busyId === t.id}>
                        <XCircle size={20} color="#ef4444" />
                      </TouchableOpacity>
                    )}
                    {t.status === 'aceptado' && isJefatura && (
                      <TouchableOpacity onPress={() => handleAnnul(t.id)} disabled={busyId === t.id}>
                        <RotateCcw size={18} color="#f59e0b" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  card: { width: '100%', maxWidth: 480, borderRadius: RADIUS.lg, borderWidth: 1, padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '800' },
  proposeBox: { padding: 12, borderRadius: RADIUS.md, borderWidth: 1, gap: 10, marginBottom: 8 },
  subTitle: { fontSize: 13, fontWeight: '700' },
  row: { flexDirection: 'row', gap: 6 },
  chip: { flex: 1, paddingVertical: 8, borderRadius: RADIUS.sm, borderWidth: 1, alignItems: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: RADIUS.md, borderWidth: 1, gap: 10 },
  itemTitle: { fontSize: 14, fontWeight: '700' },
  err: { color: '#ef4444', fontSize: 13, fontWeight: '600', marginVertical: 6 },
});
