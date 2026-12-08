import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, ActivityIndicator,
} from 'react-native';
import { UserPlus, Users, LogOut, Calendar, ShieldCheck, X } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { familyService, FamilyLink } from '../lib/familyService';
import { RADIUS, SPACE } from '../theme/tokens';
import { contentMax } from '../theme/layout';
import { Btn } from '../components/ui';

export default function RepresentanteDashboardScreen({ navigation }: any) {
  const { user, signOut } = useAuth();
  const { theme, isDarkMode, primaryColor } = useTheme();
  const [children, setChildren] = useState<FamilyLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const [childName, setChildName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [sex, setSex] = useState<'M' | 'F'>('M');
  const [unit, setUnit] = useState<'manada' | 'tropa'>('manada');
  const [relationship, setRelationship] = useState<'madre' | 'padre' | 'tutor'>('madre');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadChildren = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const list = await familyService.getMyChildren(user.id);
      setChildren(list);
    } catch (e: any) {
      console.warn('[Representante] Error cargando hijos:', e?.message || e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChildren();
  }, [user?.id]);

  const handleAddChild = async () => {
    if (!user?.id) return;
    if (!childName.trim()) {
      setErrorMsg('Escribe el nombre completo del niño o joven.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate.trim())) {
      setErrorMsg('Usa el formato YYYY-MM-DD para la fecha de nacimiento (ej. 2017-05-14).');
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    try {
      await familyService.addChildProfile({
        guardianProfileId: user.id,
        name: childName.trim(),
        birth_date: birthDate.trim(),
        sex,
        unit,
        group_name: user.group_name || 'Grupo Scout Orión #84',
        region: user.region || 'miranda',
        district: user.district || 'guarenas_guatire',
        relationship,
      });
      setChildName('');
      setBirthDate('');
      setShowAdd(false);
      await loadChildren();
    } catch (e: any) {
      setErrorMsg(e?.message || 'No se pudo agregar el hijo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, { backgroundColor: isDarkMode ? '#18181b' : primaryColor }]}>
        <View style={[styles.headerInner, contentMax]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.overline, { color: isDarkMode ? '#a1a1aa' : theme.onPrimary }]}>
              REPRESENTANTE · {user?.group_name || 'ASV'}
            </Text>
            <Text style={[styles.title, { color: isDarkMode ? '#ffffff' : theme.onPrimary }]}>
              ¡Hola, {user?.name || 'Representante'}!
            </Text>
          </View>
          <TouchableOpacity
            onPress={signOut}
            style={[styles.logoutBtn, { borderColor: isDarkMode ? '#3f3f46' : 'rgba(255,255,255,0.35)' }]}
            accessibilityRole="button"
          >
            <LogOut size={16} color={isDarkMode ? '#ffffff' : theme.onPrimary} />
            <Text style={{ fontWeight: '700', fontSize: 13, color: isDarkMode ? '#ffffff' : theme.onPrimary }}>
              Salir
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.scroll, contentMax]}>
        <View style={styles.topRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Users size={20} color={theme.accentText} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Mis Hijos ({children.length})</Text>
          </View>
          <Btn label="Agregar hijo" Icon={UserPlus} onPress={() => setShowAdd(true)} />
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={primaryColor} style={{ marginTop: 32 }} />
        ) : children.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
            <ShieldCheck size={36} color={theme.accentText} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Aún no has agregado a tus hijos</Text>
            <Text style={[styles.emptyText, { color: theme.subText }]}>
              Desde aquí podrás ver el avance de cada hijo en Manada o Tropa y subir sus evidencias o ficha médica.
            </Text>
            <Btn label="Agregar primer hijo" Icon={UserPlus} onPress={() => setShowAdd(true)} />
          </View>
        ) : (
          children.map(link => {
            const c = link.child;
            if (!c) return null;
            return (
              <TouchableOpacity
                key={link.id}
                style={[styles.childCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}
                onPress={() => navigation.navigate('ScoutFullProfile', { scoutId: c.id })}
                activeOpacity={0.85}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.childName, { color: theme.text }]}>{c.name}</Text>
                  <Text style={[styles.childMeta, { color: theme.subText }]}>
                    {(c.unit || 'manada').toUpperCase()} · {c.sex === 'F' ? 'Femenino' : 'Masculino'} · {c.birth_date || 'Sin fecha'}
                  </Text>
                </View>
                <View style={[styles.statusPill, { backgroundColor: theme.accentSoft }]}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: theme.accentText }}>
                    {c.account_status === 'pending' ? 'En revisión' : 'Activo'}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}

        <TouchableOpacity
          style={[styles.calBtn, { backgroundColor: theme.cardBg, borderColor: theme.border }]}
          onPress={() => navigation.navigate('CalendarStandalone')}
        >
          <Calendar size={18} color={theme.accentText} />
          <Text style={{ fontWeight: '700', fontSize: 14, color: theme.text }}>Ver Calendario del Grupo</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={showAdd} transparent animationType="fade" onRequestClose={() => setShowAdd(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Agregar hijo</Text>
              <TouchableOpacity onPress={() => setShowAdd(false)} accessibilityRole="button">
                <X size={20} color={theme.subText} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.label, { color: theme.subText }]}>NOMBRE COMPLETO</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
              placeholder="Ej: Sofía Pérez"
              placeholderTextColor={theme.subText}
              value={childName}
              onChangeText={setChildName}
            />

            <Text style={[styles.label, { color: theme.subText }]}>FECHA DE NACIMIENTO (YYYY-MM-DD)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.text }]}
              placeholder="2017-05-14"
              placeholderTextColor={theme.subText}
              value={birthDate}
              onChangeText={setBirthDate}
            />

            <Text style={[styles.label, { color: theme.subText }]}>SEXO</Text>
            <View style={styles.row}>
              {(['M', 'F'] as const).map(opt => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => setSex(opt)}
                  style={[
                    styles.chip,
                    { borderColor: theme.border, backgroundColor: sex === opt ? primaryColor : theme.inputBg },
                  ]}
                >
                  <Text style={{ fontWeight: '700', color: sex === opt ? theme.onPrimary : theme.text }}>
                    {opt === 'M' ? 'Masculino' : 'Femenino'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: theme.subText }]}>RAMA</Text>
            <View style={styles.row}>
              {(['manada', 'tropa'] as const).map(u => (
                <TouchableOpacity
                  key={u}
                  onPress={() => setUnit(u)}
                  style={[
                    styles.chip,
                    { borderColor: theme.border, backgroundColor: unit === u ? primaryColor : theme.inputBg },
                  ]}
                >
                  <Text style={{ fontWeight: '700', color: unit === u ? theme.onPrimary : theme.text }}>
                    {u === 'manada' ? 'Manada (7–10)' : 'Tropa (11–15)'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.label, { color: theme.subText }]}>PARENTESCO</Text>
            <View style={styles.row}>
              {(['madre', 'padre', 'tutor'] as const).map(rel => (
                <TouchableOpacity
                  key={rel}
                  onPress={() => setRelationship(rel)}
                  style={[
                    styles.chip,
                    { borderColor: theme.border, backgroundColor: relationship === rel ? primaryColor : theme.inputBg },
                  ]}
                >
                  <Text style={{ fontWeight: '700', textTransform: 'capitalize', color: relationship === rel ? theme.onPrimary : theme.text }}>
                    {rel}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

            <View style={{ marginTop: 16 }}>
              <Btn label="Guardar hijo" Icon={UserPlus} onPress={handleAddChild} loading={saving} block />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingVertical: 20, paddingHorizontal: 16 },
  headerInner: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  overline: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6 },
  title: { fontSize: 22, fontWeight: '800', marginTop: 2 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.md, borderWidth: 1 },
  scroll: { padding: SPACE.lg, gap: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  emptyCard: { padding: 24, borderRadius: RADIUS.lg, borderWidth: 1, alignItems: 'center', gap: 10 },
  emptyTitle: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 4 },
  childCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: RADIUS.lg, borderWidth: 1, gap: 12 },
  childName: { fontSize: 16, fontWeight: '700' },
  childMeta: { fontSize: 13, marginTop: 2 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.pill },
  calBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: RADIUS.md, borderWidth: 1, marginTop: 8 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', alignItems: 'center', padding: 16 },
  modalCard: { width: '100%', maxWidth: 440, borderRadius: RADIUS.lg, borderWidth: 1, padding: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  modalTitle: { fontSize: 18, fontWeight: '800' },
  label: { fontSize: 12, fontWeight: '700', marginTop: 10, marginBottom: 4 },
  input: { borderWidth: 1, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  row: { flexDirection: 'row', gap: 8 },
  chip: { flex: 1, paddingVertical: 9, borderRadius: RADIUS.md, borderWidth: 1, alignItems: 'center' },
  errorText: { color: '#ef4444', fontSize: 13, fontWeight: '600', marginTop: 10 },
});
