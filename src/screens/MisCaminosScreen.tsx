import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Compass, Calendar, Award, ArrowLeft } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { familyService, MemberTrajectory } from '../lib/familyService';
import { navigateBackOrHome } from '../utils/navigationHelper';
import { RADIUS, SPACE, RAMA_ACCENTS } from '../theme/tokens';
import { contentMax } from '../theme/layout';

const UNIT_LABELS: Record<string, string> = {
  manada: 'Caminos de Manada',
  tropa: 'Caminos de Tropa',
  caminantes: 'Caminos de Caminantes',
  comunidad: 'Caminos de Caminantes',
  clan: 'Caminos de Clan',
  comunidad_activa: 'Comunidad Activa',
  grupo: 'Jefatura / Grupo',
};

export default function MisCaminosScreen({ route, navigation }: any) {
  const { user } = useAuth();
  const { theme, primaryColor } = useTheme();
  const targetId = route?.params?.profileId || user?.id;
  const includeAnnulled = !!route?.params?.includeAnnulled;

  const [items, setItems] = useState<MemberTrajectory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    if (!targetId) {
      setLoading(false);
      return;
    }
    familyService
      .getTrajectories(targetId, includeAnnulled)
      .then(list => {
        if (alive) setItems(list);
      })
      .catch(e => console.warn('[MisCaminos] Error:', e?.message || e))
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => { alive = false; };
  }, [targetId, includeAnnulled]);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <ScrollView contentContainerStyle={[styles.scroll, contentMax]}>
        <TouchableOpacity
          onPress={() => navigateBackOrHome(navigation, user?.role)}
          style={[styles.backBtn, { backgroundColor: theme.cardBg, borderColor: theme.border }]}
          accessibilityRole="button"
        >
          <ArrowLeft size={16} color={theme.text} />
          <Text style={{ fontSize: 13, fontWeight: '700', color: theme.text }}>Volver</Text>
        </TouchableOpacity>
        <View style={[styles.hero, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
          <Compass size={26} color={theme.accentText} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.text }]}>Mis Caminos</Text>
            <Text style={[styles.subtitle, { color: theme.subText }]}>
              Historial de tu recorrido por cada rama y rol dentro de la Asociación de Scouts de Venezuela.
            </Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={primaryColor} style={{ marginTop: 32 }} />
        ) : items.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
            <Award size={32} color={theme.accentText} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Tu recorrido comienza aquí</Text>
            <Text style={[styles.emptyText, { color: theme.subText }]}>
              Cuando completes etapas o pases de unidad, cada tramo quedará guardado aquí como historial de solo lectura.
            </Text>
          </View>
        ) : (
          items.map(t => {
            const unitKey = (t.unit || 'grupo').toLowerCase();
            const dotColor = RAMA_ACCENTS[unitKey] || primaryColor;
            const isCurrent = !t.ended_at && t.status === 'activo';
            return (
              <View
                key={t.id}
                style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}
              >
                <View style={[styles.dot, { backgroundColor: dotColor }]} />
                <View style={{ flex: 1 }}>
                  <View style={styles.cardHeader}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>
                      {UNIT_LABELS[unitKey] || (t.unit || 'Grupo').toUpperCase()}
                    </Text>
                    <View style={[styles.pill, { backgroundColor: isCurrent ? theme.okSoft : theme.accentSoft }]}>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: isCurrent ? theme.ok : theme.accentText }}>
                        {isCurrent ? 'Actual' : t.status}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.meta, { color: theme.subText }]}>
                    {t.group_name} · Rol: {t.role}
                  </Text>
                  <View style={styles.dateRow}>
                    <Calendar size={13} color={theme.subText} />
                    <Text style={[styles.dateText, { color: theme.subText }]}>
                      Desde {t.started_at}{t.ended_at ? ` hasta ${t.ended_at}` : ' · En curso'}
                    </Text>
                  </View>
                  {!!t.reason && (
                    <Text style={[styles.reason, { color: theme.subText }]}>{t.reason}</Text>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: SPACE.lg, gap: 12 },
  backBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.md, borderWidth: 1 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: RADIUS.lg, borderWidth: 1 },
  title: { fontSize: 20, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2, lineHeight: 18 },
  empty: { padding: 24, borderRadius: RADIUS.lg, borderWidth: 1, alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '700' },
  emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  card: { flexDirection: 'row', gap: 12, padding: 16, borderRadius: RADIUS.lg, borderWidth: 1 },
  dot: { width: 12, height: 12, borderRadius: 6, marginTop: 6 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700', flex: 1 },
  pill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: RADIUS.pill },
  meta: { fontSize: 13, marginTop: 3 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  dateText: { fontSize: 12, fontWeight: '600' },
  reason: { fontSize: 12, marginTop: 6, fontStyle: 'italic' },
});
