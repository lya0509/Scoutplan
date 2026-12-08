import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, ScrollView, Switch, ActivityIndicator,
} from 'react-native';
import { Users, Plus, X } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { seisenaService, ManadaSeisena, SeisenaKind } from '../lib/seisenaService';
import { RADIUS } from '../theme/tokens';
import { Btn } from './ui';

interface Props {
  visible: boolean;
  onClose: () => void;
  onChanged?: () => void;
}

const COLOR_PRESETS = ['#ffffff', '#ffb300', '#ef4444', '#2563eb', '#16a34a', '#9333ea', '#78350f', '#18181b'];

export function SeisenasModal({ visible, onClose, onChanged }: Props) {
  const { user } = useAuth();
  const { theme, primaryColor } = useTheme();
  const [seisenas, setSeisenas] = useState<ManadaSeisena[]>([]);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState('');
  const [colorHex, setColorHex] = useState('#ffb300');
  const [kind, setKind] = useState<SeisenaKind>('mixta');
  const [allowOverflow, setAllowOverflow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = async () => {
    if (!user?.group_name) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const list = await seisenaService.listByGroup(user.group_name);
      setSeisenas(list);
    } catch (e: any) {
      setErrorMsg(e?.message || 'No se pudieron cargar las seisenas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible) load();
  }, [visible]);

  const handleCreate = async () => {
    if (!user?.group_name) return;
    if (!name.trim()) {
      setErrorMsg('Escribe el nombre de la seisena (ej. Seisena Blanca).');
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    try {
      await seisenaService.createSeisena({
        groupName: user.group_name,
        name: name.trim(),
        colorHex,
        kind,
        maxMembers: allowOverflow ? 7 : 6,
        allowOverflow,
        createdBy: user.id,
      });
      setName('');
      await load();
      onChanged?.();
    } catch (e: any) {
      setErrorMsg(e?.message || 'No se pudo crear la seisena.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Users size={18} color={theme.accentText} />
              <Text style={[styles.title, { color: theme.text }]}>Seisenas de Manada</Text>
            </View>
            <TouchableOpacity onPress={onClose} accessibilityRole="button">
              <X size={20} color={theme.subText} />
            </TouchableOpacity>
          </View>

          <View style={[styles.formBox, { borderColor: theme.border, backgroundColor: theme.bg }]}>
            <Text style={[styles.label, { color: theme.subText }]}>NUEVA SEISENA</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
              placeholder="Ej: Seisena Blanca"
              placeholderTextColor={theme.subText}
              value={name}
              onChangeText={setName}
            />

            <Text style={[styles.label, { color: theme.subText }]}>COLOR</Text>
            <View style={styles.colorRow}>
              {COLOR_PRESETS.map(c => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setColorHex(c)}
                  style={[
                    styles.swatch,
                    { backgroundColor: c, borderColor: colorHex === c ? primaryColor : theme.border, borderWidth: colorHex === c ? 3 : 1 },
                  ]}
                />
              ))}
            </View>

            <Text style={[styles.label, { color: theme.subText }]}>TIPO</Text>
            <View style={styles.row}>
              {([
                { id: 'mixta', label: 'Mixta' },
                { id: 'ninos', label: 'Solo niños' },
                { id: 'ninas', label: 'Solo niñas' },
              ] as const).map(opt => (
                <TouchableOpacity
                  key={opt.id}
                  onPress={() => setKind(opt.id)}
                  style={[
                    styles.chip,
                    { borderColor: theme.border, backgroundColor: kind === opt.id ? primaryColor : theme.cardBg },
                  ]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: kind === opt.id ? theme.onPrimary : theme.text }}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.switchRow}>
              <Text style={{ fontSize: 13, color: theme.text, flex: 1 }}>Permitir más de 6 lobatos</Text>
              <Switch value={allowOverflow} onValueChange={setAllowOverflow} />
            </View>

            {errorMsg && <Text style={styles.err}>{errorMsg}</Text>}

            <Btn label="Crear seisena" Icon={Plus} onPress={handleCreate} loading={saving} block />
          </View>

          <ScrollView style={{ maxHeight: 220 }} contentContainerStyle={{ gap: 8, paddingTop: 10 }}>
            {loading ? (
              <ActivityIndicator color={primaryColor} style={{ marginVertical: 16 }} />
            ) : seisenas.length === 0 ? (
              <Text style={{ color: theme.subText, textAlign: 'center', paddingVertical: 12 }}>
                Aún no hay seisenas creadas en este grupo.
              </Text>
            ) : (
              seisenas.map(s => (
                <View key={s.id} style={[styles.item, { borderColor: theme.border, backgroundColor: theme.bg }]}>
                  <View style={[styles.dot, { backgroundColor: s.color_hex, borderColor: theme.border }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: theme.text }}>{s.name}</Text>
                    <Text style={{ fontSize: 12, color: theme.subText }}>
                      {s.kind === 'mixta' ? 'Mixta' : s.kind === 'ninos' ? 'Solo niños' : 'Solo niñas'} · Tope {s.max_members}
                    </Text>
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
  card: { width: '100%', maxWidth: 460, borderRadius: RADIUS.lg, borderWidth: 1, padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '800' },
  formBox: { padding: 12, borderRadius: RADIUS.md, borderWidth: 1, gap: 8 },
  label: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  input: { borderWidth: 1, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 9, fontSize: 14 },
  colorRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  swatch: { width: 28, height: 28, borderRadius: 14 },
  row: { flexDirection: 'row', gap: 6 },
  chip: { flex: 1, paddingVertical: 8, borderRadius: RADIUS.sm, borderWidth: 1, alignItems: 'center' },
  switchRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 4 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: RADIUS.md, borderWidth: 1 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 1 },
  err: { color: '#ef4444', fontSize: 13, fontWeight: '600' },
});
