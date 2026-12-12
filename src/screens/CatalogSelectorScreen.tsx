import React, { useState, useEffect } from 'react';
import { liveStyles } from '../theme/liveStyles';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Modal
} from 'react-native';
import { Search, CheckSquare, Square, Lock, XCircle, ArrowLeft, CheckCircle2 } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabaseClient';
import { dataService } from '../lib/dataService';
import { activitiesCatalog } from '../data/activitiesCatalog';
import { stagesFor } from '../data/unitTemplates';
const stagesData = stagesFor('clan'); // Multi-rama listo: usar stagesFor(unit) al cargar etapas oficiales
import { colors } from '../theme/colors';
import { showAlert } from '../utils/alert';
import { checkProfileCompletion } from '../utils/profileGuard';

const SUB_AREAS = [
  'TODAS',
  'RELIGIÓN',
  'FAMILIA',
  'COMUNIDAD',
  'ESCUELA O TRABAJO',
  'IDENTIDAD NACIONAL',
  'CAMPISMO',
  'PIONERISMO',
  'ESPECIALIDADES (ACTIVIDADES)',
  'EXPLORACIÓN',
  'LEY Y PROMESA',
  'CONSERVACIÓN',
  'DESARROLLO CORPORAL',
  'DESARROLLO CULTURAL',
  'DESARROLLO OCUPACIONAL',
  'DESARROLLO SOCIAL',
  'DESARROLLO ESPIRITUAL',
  'LIDERAZGO'
];

export default function CatalogSelectorScreen({ route, navigation }: any) {
  const { stageId = 'expedicionario', reqId, reqType = 'basica', requiredCount = 12, stageStatus: paramStageStatus } = route.params || {};
  const { user } = useAuth();
  const { isDarkMode, theme } = useTheme();

  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState('TODAS');
  
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [disabledIds, setDisabledIds] = useState<string[]>([]);
  const [stageStatus, setStageStatus] = useState<string>('En Progreso');
  // Etapa en la que el joven está trabajando ahora (la primera sin aprobar)
  const [currentStageId, setCurrentStageId] = useState<string | null>(null);
  
  const [modalMessage, setModalMessage] = useState<string | null>(null);

  const bg = theme?.bg || (isDarkMode ? '#09090b' : '#f8fafc');
  const textColor = theme?.text || (isDarkMode ? '#f4f4f5' : '#0f172a');
  const subTextColor = theme?.subText || (isDarkMode ? '#a1a1aa' : '#64748b');
  const cardBg = theme?.cardBg || (isDarkMode ? '#18181b' : '#ffffff');
  const borderColor = theme?.border || (isDarkMode ? '#27272a' : '#e2e8f0');
  const inputBg = theme?.inputBg || (isDarkMode ? '#27272a' : '#f1f5f9');

  const isBasicType = String(reqType).toLowerCase().includes('basic');

  // Filtrar catálogo para obtener solo actividades válidas (excluyendo resúmenes de cuadros de adelanto)
  const validCatalogActivities = activitiesCatalog.filter(act => {
    if (
      act.superArea === 'CUADRO DE ADELANTOS' || 
      ['PRECURSOR', 'EXPEDICIONARIO', 'DESCUBRIDOR', 'FUNDADOR'].includes(act.superArea)
    ) {
      return false;
    }
    const superStr = (act.superArea || '').toUpperCase();
    const subStr = (act.subArea || '').toUpperCase();
    const areaStr = (act.area || '').toUpperCase();

    const isMatchBasic = superStr === 'BÁSICAS' || subStr.includes('BÁSIC') || areaStr.includes('BÁSIC');
    const isMatchOptional = superStr === 'OPCIONALES' || subStr.includes('OPCIONAL') || areaStr.includes('OPCIONAL');

    return isBasicType ? isMatchBasic : isMatchOptional;
  });

  const validCatalogIdSet = new Set(validCatalogActivities.map(a => a.id));
  const allCatalogIdSet = new Set(
    activitiesCatalog
      .filter(act => !['CUADRO DE ADELANTOS', 'PRECURSOR', 'EXPEDICIONARIO', 'DESCUBRIDOR', 'FUNDADOR'].includes(act.superArea))
      .map(a => a.id)
  );

  useEffect(() => {
    loadData();
  }, [user, stageId, reqType]);

  const loadData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      // 1. Obtener estado de la etapa considerando la cadena de progresión completa
      // Con copia offline: sin red se mantiene la etapa real (no se bloquea todo)
      const statusMap: Record<string, string> = await dataService.getAllStageStatuses(user.id);

      let prevApproved = true;
      let computedStatus = 'En Progreso';
      for (const stg of stagesData) {
        const dbSt = statusMap[stg.id];
        if (!prevApproved) {
          if (stg.id === stageId) { computedStatus = 'Bloqueada'; break; }
        } else if (dbSt === 'Aprobada') {
          if (stg.id === stageId) { computedStatus = 'Aprobada'; break; }
        } else if (dbSt === 'En Revision') {
          if (stg.id === stageId) { computedStatus = 'En Revision'; break; }
        } else {
          if (stg.id === stageId) { computedStatus = 'En Progreso'; break; }
        }
        prevApproved = dbSt === 'Aprobada';
      }

      setStageStatus(paramStageStatus || computedStatus);
      const firstOpen = stagesData.find(stg => statusMap[stg.id] !== 'Aprobada');
      setCurrentStageId(firstOpen ? firstOpen.id : null);

      // 2. Obtener requisitos del usuario
      const userReqs = await dataService.getRequirementRows(user.id);

      const currentStageCompleted: string[] = [];
      const previousCompleted: string[] = [];

      if (userReqs && userReqs.length > 0) {
        userReqs.forEach(r => {
          if (r.completed) {
            // Solo considerar si es una actividad válida del catálogo para este tipo
            if (validCatalogIdSet.has(r.requirement_id)) {
              if (r.stage_id === stageId) {
                currentStageCompleted.push(r.requirement_id);
              } else {
                previousCompleted.push(r.requirement_id);
              }
            } else if (allCatalogIdSet.has(r.requirement_id) && r.stage_id !== stageId) {
              previousCompleted.push(r.requirement_id);
            }
          }
        });
      }

      // Fallback local
      try {
        const rawLocal = await AsyncStorage.getItem(`@scout_catalog_ids_${user.id}_${stageId}_${reqType}`);
        if (rawLocal) {
          const parsed: string[] = JSON.parse(rawLocal);
          parsed.forEach(id => {
            if (validCatalogIdSet.has(id) && !currentStageCompleted.includes(id)) {
              currentStageCompleted.push(id);
            }
          });
        }
      } catch {}

      setSelectedIds(currentStageCompleted);
      setDisabledIds(previousCompleted);
    } catch (err) {
      console.error('Error cargando catálogo:', err);
    } finally {
      setLoading(false);
    }
  };

  const isReadOnly = stageStatus === 'En Revision' || stageStatus === 'Aprobada' || stageStatus === 'Bloqueada';
  const isClosed = stageStatus === 'En Revision' || stageStatus === 'Aprobada';
  const closedStageText = stageStatus === 'Aprobada'
    ? 'Esta etapa ya está aprobada, por eso no se pueden marcar actividades.'
    : 'Esta etapa está en revisión por tu dirigente, por eso no se pueden cambiar las actividades.';
  const currentStageTitle = currentStageId && currentStageId !== stageId
    ? stagesData.find(s => s.id === currentStageId)?.title
    : undefined;

  const handleToggleActivity = async (id: string) => {
    if (stageStatus === 'Bloqueada') {
      showAlert('Etapa Bloqueada', 'No puedes seleccionar actividades para una etapa que se encuentra bloqueada. Completa y aprueba primero las etapas anteriores.');
      return;
    }
    if (isReadOnly || !user) {
      showAlert(
        stageStatus === 'Aprobada' ? '✅ Etapa ya aprobada' : '⏳ Etapa en revisión',
        `${closedStageText} Aquí solo puedes consultar.${currentStageTitle ? ` Tu etapa actual es ${currentStageTitle}.` : ''}`
      );
      return;
    }
    if (!checkProfileCompletion(user, navigation)) return;

    if (disabledIds.includes(id)) {
      setModalMessage('Esta actividad ya fue completada en una etapa anterior y no se puede repetir.');
      return;
    }

    const isCurrentlySelected = selectedIds.includes(id);

    if (!isCurrentlySelected && selectedIds.length >= requiredCount) {
      setModalMessage(`Ya alcanzaste el cupo requerido de ${requiredCount} actividades ${isBasicType ? 'básicas' : 'opcionales'} para esta etapa.`);
      return;
    }

    const newSelection = isCurrentlySelected
      ? selectedIds.filter(item => item !== id)
      : [...selectedIds, id];

    setSelectedIds(newSelection);

    // Guardar en almacenamiento local
    await AsyncStorage.setItem(
      `@scout_catalog_ids_${user.id}_${stageId}_${reqType}`,
      JSON.stringify(newSelection)
    ).catch(() => {});

    // Guardar la actividad del catálogo en Supabase y localmente
    await dataService.toggleRequirement(user.id, stageId, id, !isCurrentlySelected);

    // Actualizar automáticamente el requisito padre de la etapa si se especificó reqId
    if (reqId) {
      const willBeCompleted = newSelection.length >= requiredCount;
      await dataService.toggleRequirement(user.id, stageId, reqId, willBeCompleted);
    }
  };

  const filteredActivities = validCatalogActivities.filter(act => {
    // 1. Filtrar por Categoría seleccionada (TODAS o subárea específica)
    const isAreaMatch = selectedArea === 'TODAS' || 
      act.subArea === selectedArea || 
      act.area === selectedArea;

    // 2. Búsqueda por texto libre
    const isSearchMatch = searchQuery.trim() === '' || 
      (act.text && act.text.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (act.subArea && act.subArea.toLowerCase().includes(searchQuery.toLowerCase()));

    return isAreaMatch && isSearchMatch;
  });

  const handleReturnToStage = () => {
    if (navigation?.canGoBack()) {
      navigation.goBack();
    } else if (stageId) {
      navigation.navigate('StageDetail', { stageId });
    } else {
      navigation.navigate('PlanProgresivo');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      {/* Cabecera */}
      <View style={[styles.header, { backgroundColor: isDarkMode ? '#121214' : '#ffffff', borderColor: borderColor }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20, backgroundColor: isDarkMode ? '#27272a' : '#f1f5f9', marginRight: 10 }}
            onPress={handleReturnToStage}
          >
            <ArrowLeft size={16} color={textColor} style={{ marginRight: 4 }} />
            <Text style={{ fontWeight: 'bold', fontSize: 13, color: textColor }}>Volver</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: textColor, flex: 1 }]}>
            Catálogo de Actividades {isBasicType ? 'Básicas' : 'Opcionales'}
          </Text>
        </View>

        {stageStatus === 'Bloqueada' && (
          <View style={{ backgroundColor: isDarkMode ? '#450a0a' : '#fee2e2', borderColor: '#ef4444', borderWidth: 1, borderRadius: 12, padding: 10, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Lock size={18} color="#ef4444" />
            <Text style={{ color: isDarkMode ? '#fca5a5' : '#b91c1c', fontSize: 12, fontWeight: 'bold', flex: 1 }}>
              Esta etapa está bloqueada. Debes completar y tener aprobadas las etapas anteriores antes de seleccionar actividades aquí.
            </Text>
          </View>
        )}
        
        {isClosed && (
          <View style={{ backgroundColor: isDarkMode ? '#1e293b' : '#eff6ff', borderColor: '#3b82f6', borderWidth: 1, borderRadius: 12, padding: 10, marginBottom: 10, gap: 8 }}>
            <Text style={{ color: isDarkMode ? '#bfdbfe' : '#1e40af', fontSize: 13, fontWeight: 'bold' }}>
              {stageStatus === 'Aprobada' ? '✅ ' : '⏳ '}{closedStageText} Aquí solo puedes consultar.
            </Text>
            {!!currentStageTitle && (
              <TouchableOpacity
                onPress={() => navigation.navigate('StageDetail', { stageId: currentStageId })}
                style={{ alignSelf: 'flex-start', backgroundColor: '#2563eb', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 }}
                accessibilityRole="button"
              >
                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 13 }}>Ir a mi etapa actual: {currentStageTitle} ➔</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <View style={styles.counterBox}>
          <Text style={[styles.counterText, { color: subTextColor }]}>
            Seleccionadas: <Text style={[styles.counterHighlight, { color: theme.accentText }]}>{selectedIds.length}</Text> / {requiredCount}
          </Text>
          {selectedIds.length >= requiredCount && (
            <View style={styles.completedBadgeWrapper}>
              <CheckCircle2 size={14} color="#16a34a" style={{ marginRight: 4 }} />
              <Text style={styles.completedBadge}>REQUISITO CUMPLIDO</Text>
            </View>
          )}
        </View>

        {/* Buscador */}
        <View style={[styles.searchWrapper, { backgroundColor: inputBg, borderColor: borderColor }]}>
          <Search size={18} color={isDarkMode ? '#a1a1aa' : '#71717a'} style={{ marginRight: 8 }} />
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            placeholder="Buscar por palabra clave, nudos, fogata, comunidad..."
            placeholderTextColor={isDarkMode ? '#71717a' : '#a1a1aa'}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Filtros por Categorías / Subáreas exactas */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
          {SUB_AREAS.map(area => (
            <TouchableOpacity
              key={area}
              style={[
                styles.chip,
                { backgroundColor: inputBg, borderColor: borderColor },
                selectedArea === area && { backgroundColor: colors.primary, borderColor: colors.primary }
              ]}
              onPress={() => setSelectedArea(area)}
            >
              <Text style={[
                styles.chipText,
                { color: subTextColor },
                selectedArea === area && { color: colors.onPrimary, fontWeight: 'bold' }
              ]}>
                {area === 'TODAS' ? 'TODAS LAS CATEGORÍAS' : area}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Lista de Actividades */}
      <ScrollView style={{ flex: 1, padding: 16 }} contentContainerStyle={{ paddingBottom: 30 }}>
        {loading ? (
          <View style={{ alignItems: 'center', marginTop: 40 }}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={{ color: subTextColor, marginTop: 12, fontSize: 13 }}>Cargando catálogo de actividades...</Text>
          </View>
        ) : filteredActivities.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: cardBg, borderColor: borderColor }]}>
            <Text style={[styles.emptyTitle, { color: textColor }]}>No se encontraron actividades</Text>
            <Text style={{ color: subTextColor, fontSize: 12, marginTop: 4 }}>Prueba buscando otra palabra o selecciona "TODAS LAS CATEGORÍAS"</Text>
          </View>
        ) : (
          filteredActivities.map(act => {
            const isSelected = selectedIds.includes(act.id);
            const isDisabled = disabledIds.includes(act.id);

            return (
              <TouchableOpacity
                key={act.id}
                style={[
                  styles.card,
                  { backgroundColor: cardBg, borderColor: borderColor },
                  isSelected && (isDarkMode ? styles.cardSelectedDark : styles.cardSelected),
                  isDisabled && (isDarkMode ? styles.cardDisabledDark : styles.cardDisabled)
                ]}
                onPress={() => handleToggleActivity(act.id)}
                disabled={isDisabled}
                activeOpacity={0.7}
              >
                <View style={styles.iconBox}>
                  {isDisabled ? (
                    <Lock size={22} color={isDarkMode ? '#52525b' : '#aaa'} />
                  ) : isSelected ? (
                    <CheckSquare size={22} color={colors.primary} />
                  ) : (
                    <Square size={22} color={isDarkMode ? '#71717a' : '#888'} />
                  )}
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={[
                    styles.cardText,
                    { color: textColor },
                    isSelected && styles.cardTextSelected,
                    isDisabled && { color: isDarkMode ? '#52525b' : '#aaa' }
                  ]}>
                    {act.text}
                  </Text>
                  
                  <View style={styles.tagRow}>
                    {act.subArea ? <Text style={[styles.tagText, { color: theme.accentText, fontWeight: 'bold' }]}>{act.subArea}</Text> : null}
                    {act.area ? <Text style={[styles.tagAreaText, { color: subTextColor }]}>• {act.area}</Text> : null}
                    {isDisabled && (
                      <Text style={styles.disabledTagText}>Completada en etapa anterior</Text>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* BARRA INFERIOR: BOTÓN DE GUARDAR Y ACEPTAR REQUISITO */}
      {!isReadOnly && (
        <View style={[styles.bottomBar, { backgroundColor: isDarkMode ? '#121214' : 'white', borderTopColor: borderColor }]}>
          <TouchableOpacity
            style={[
              styles.saveAcceptBtn,
              selectedIds.length < requiredCount && styles.saveAcceptBtnPartial
            ]}
            onPress={async () => {
              if (!user) return;
              const isCompleted = selectedIds.length >= requiredCount;
              if (reqId) {
                await dataService.toggleRequirement(user.id, stageId, reqId, isCompleted);
              }
              showAlert(
                isCompleted ? '¡Requisito Aceptado y Completado!' : 'Progreso Guardado',
                isCompleted
                  ? `¡Seleccionaste las ${requiredCount} actividades! Se marcó el requisito con un check (✓) en tu etapa.`
                  : `Has seleccionado ${selectedIds.length} de ${requiredCount} actividades. Recuerda completarlas todas.`
              );
              handleReturnToStage();
            }}
          >
            <CheckSquare size={20} color="white" style={{ marginRight: 8 }} />
            <Text style={styles.saveAcceptBtnText}>
              {selectedIds.length >= requiredCount
                ? `ACEPTAR Y COMPLETAR REQUISITO (${selectedIds.length}/${requiredCount})`
                : `GUARDAR SELECCIÓN (${selectedIds.length}/${requiredCount})`}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Modal de Aviso */}
      <Modal visible={modalMessage !== null} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: cardBg, borderColor: borderColor, borderWidth: 1 }]}>
            <XCircle size={40} color="#f59e0b" style={{ marginBottom: 12 }} />
            <Text style={[styles.modalTitle, { color: textColor }]}>Atención</Text>
            <Text style={[styles.modalDesc, { color: subTextColor }]}>{modalMessage}</Text>
            
            <TouchableOpacity style={styles.modalBtn} onPress={() => setModalMessage(null)}>
              <Text style={styles.modalBtnText}>Entendido</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = liveStyles(() => StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 18, borderBottomWidth: 1 },
  title: { fontSize: 18, fontWeight: 'bold' },
  counterBox: { marginVertical: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  counterText: { fontSize: 14, fontWeight: '600' },
  counterHighlight: { color: colors.accentText, fontWeight: 'bold', fontSize: 16 },
  completedBadgeWrapper: { flexDirection: 'row', alignItems: 'center' },
  completedBadge: { color: '#16a34a', fontWeight: 'bold', fontSize: 12 },
  searchWrapper: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, height: 40, marginTop: 4 },
  searchInput: { flex: 1, fontSize: 14 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1, marginRight: 8 },
  chipText: { fontSize: 12 },

  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, marginBottom: 10, borderWidth: 1, elevation: 2 },
  cardSelected: { backgroundColor: colors.accentSoft, borderColor: colors.accentText },
  cardSelectedDark: { backgroundColor: colors.accentSoft, borderColor: colors.primary },
  cardDisabled: { backgroundColor: '#f1f5f9', opacity: 0.7 },
  cardDisabledDark: { backgroundColor: '#0d0d0e', opacity: 0.7 },
  iconBox: { marginRight: 14 },
  cardText: { fontSize: 14, fontWeight: 'bold', lineHeight: 20 },
  cardTextSelected: { color: colors.accentText },
  tagRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  tagText: { fontSize: 12 },
  tagAreaText: { fontSize: 12 },
  disabledTagText: { fontSize: 12, color: '#ef4444', fontWeight: 'bold' },

  emptyCard: { padding: 30, alignItems: 'center', borderRadius: 16, borderWidth: 1, marginTop: 20 },
  emptyTitle: { fontSize: 15, fontWeight: 'bold' },

  bottomBar: { padding: 16, borderTopWidth: 1 },
  saveAcceptBtn: { backgroundColor: '#16a34a', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 16 },
  saveAcceptBtnPartial: { backgroundColor: colors.primary },
  saveAcceptBtnText: { color: colors.onPrimary, fontWeight: 'bold', fontSize: 14, letterSpacing: 0.5 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalCard: { width: '100%', maxWidth: 360, borderRadius: 20, padding: 24, alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 6 },
  modalDesc: { fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 20 },
  modalBtn: { backgroundColor: colors.primary, paddingVertical: 12, paddingHorizontal: 30, borderRadius: 12 },
  modalBtnText: { color: colors.onPrimary, fontWeight: 'bold', fontSize: 14 }
}));
