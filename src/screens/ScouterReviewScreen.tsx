import React, { useEffect, useState } from 'react';
import { liveStyles } from '../theme/liveStyles';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { CheckSquare, Square, CheckCircle, ChevronDown, ChevronUp, BookOpen, Flag, Moon, ArrowLeft, Compass, Tent, HeartHandshake, Sparkles, Lightbulb, Pencil, Undo2 } from 'lucide-react-native';
import { Btn, CheckMark } from '../components/ui';
import { dataService } from '../lib/dataService';
import { useTheme } from '../context/ThemeContext';
import { stagesFor } from '../data/unitTemplates';
const stagesData = stagesFor('clan'); // Multi-rama listo: usar stagesFor(unit) al cargar etapas oficiales
import { activitiesCatalog } from '../data/activitiesCatalog';
import { NochesAireLibreModal } from '../components/NochesAireLibreModal';
import { VidaGrupoModal } from '../components/VidaGrupoModal';
import { colors } from '../theme/colors';
import { showAlert } from '../utils/alert';
import { navigateBackOrHome } from '../utils/navigationHelper';

export default function ScouterReviewScreen({ route, navigation }: any) {
  const { scoutId, stageId, scoutName } = route.params;
  const { isDarkMode, theme } = useTheme();
  
  const stageTemplate = stagesData.find(s => s.id === stageId);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  // Actividades del catálogo hechas EN ESTA ETAPA, separadas en básicas y opcionales
  const [activitiesByType, setActivitiesByType] = useState<{ basica: any[]; opcional: any[] }>({ basica: [], opcional: [] });
  const [cipSelectionsMap, setCipSelectionsMap] = useState<Record<string, any[]>>({});
  const [vidaGrupoMap, setVidaGrupoMap] = useState<Record<string, any[]>>({});
  const [personalesMap, setPersonalesMap] = useState<Record<string, any[]>>({});
  const [linkedCertMap, setLinkedCertMap] = useState<Record<string, any>>({});
  const [showCatalogDetails, setShowCatalogDetails] = useState<Record<string, boolean>>({});
  const [nightsMap, setNightsMap] = useState<Record<string, any[]>>({});
  const [showNochesModal, setShowNochesModal] = useState(false);
  const [selectedReqForNoches, setSelectedReqForNoches] = useState<any>(null);
  const [showVidaGrupoModal, setShowVidaGrupoModal] = useState(false);
  const [selectedReqForVidaGrupo, setSelectedReqForVidaGrupo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  // Estado real de la etapa en la cadena (una etapa es «Bloqueada» si la anterior no está aprobada)
  const [stageStatus, setStageStatus] = useState<string>('En Progreso');
  // La ficha se abre para CONSULTAR: tocar un requisito no cambia nada hasta pulsar «Editar».
  // (Antes cada toque marcaba/desmarcaba al momento y se cambiaban requisitos sin querer.)
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    if (!stageTemplate) return;

    const statusMap = await dataService.getAllStageStatuses(scoutId).catch(() => ({} as Record<string, string>));
    let prevApproved = true;
    for (const stg of stagesData) {
      const dbSt = statusMap[stg.id];
      if (stg.id === stageId) {
        setStageStatus(!prevApproved ? 'Bloqueada' : (dbSt || 'En Progreso'));
        break;
      }
      prevApproved = dbSt === 'Aprobada';
    }

    const loadedChecks: Record<string, boolean> = {};
    const loadedNights: Record<string, any[]> = {};
    const loadedVg: Record<string, any[]> = {};
    const loadedCipSels: Record<string, any[]> = {};
    const loadedPersonales: Record<string, any[]> = {};

    const allLinks = await dataService.getAllLinkedCertificates(scoutId);
    setLinkedCertMap(allLinks || {});

    for (const req of stageTemplate.requirements) {
      loadedChecks[req.id] = await dataService.getRequirement(scoutId, stageId, req.id);

      if (req.type === 'aire_libre' || req.text.toLowerCase().includes('noche')) {
        const logs = await dataService.getNightsLog(scoutId, stageId, req.id);
        loadedNights[req.id] = logs || [];
      }

      if (req.type === 'vida_grupo' || req.text.toLowerCase().includes('peregrinaje') || req.text.toLowerCase().includes('campamento') || req.text.toLowerCase().includes('proyecto de servicio') || req.text.toLowerCase().includes('vida de grupo')) {
        const logs = await dataService.getVidaGrupoLog(scoutId, stageId, req.id);
        loadedVg[req.id] = logs || [];
      }

      if (req.type === 'personales') {
        const acts = await dataService.getPersonalActivities(scoutId, stageId, req.id);
        loadedPersonales[req.id] = acts || [];
      }

      if (req.type === 'ciclos' || req.text.toLowerCase().includes('ciclo')) {
        const sels = await dataService.getCipSelections(scoutId, stageId, req.id);
        loadedCipSels[req.id] = sels || [];
      }
    }
    setChecks(loadedChecks);
    setNightsMap(loadedNights);
    setVidaGrupoMap(loadedVg);
    setCipSelectionsMap(loadedCipSels);
    setPersonalesMap(loadedPersonales);

    // Actividades del catálogo que el Scout marcó en ESTA etapa (antes salían las de todas
    // las etapas, y la misma lista en Básicas y en Opcionales)
    const reqRows = await dataService.getRequirementRows(scoutId);
    const stageActIds = new Set(reqRows.filter(r => r.completed && r.stage_id === stageId).map(r => r.requirement_id));
    setActivitiesByType({
      basica: activitiesCatalog.filter(act => stageActIds.has(act.id) && act.superArea === 'BÁSICAS'),
      opcional: activitiesCatalog.filter(act => stageActIds.has(act.id) && act.superArea === 'OPCIONALES'),
    });

    setLoading(false);
  };

  const isBlocked = stageStatus === 'Bloqueada';

  /** Qué le falta registrar al joven para este requisito (null = tiene su registro). */
  const missingEvidence = (req: any): string | null => {
    const need = req.requiredCount || 1;
    if (req.type === 'basica' || req.type === 'opcional') {
      const n = (req.type === 'opcional' ? activitiesByType.opcional : activitiesByType.basica).length;
      return n >= (req.requiredCount || 0) ? null : `solo registró ${n} de ${req.requiredCount} actividades del catálogo`;
    }
    if (req.type === 'cursos' || req.type === 'especialidad') {
      return linkedCertMap[req.id]?.certTitle || linkedCertMap[`${stageId}_${req.id}`]?.certTitle ? null : 'no vinculó ningún certificado';
    }
    if (req.type === 'ciclos') {
      const n = (cipSelectionsMap[req.id] || []).length;
      return n >= need ? null : `registró ${n} de ${need} CIP`;
    }
    if (req.type === 'vida_grupo') {
      const n = (vidaGrupoMap[req.id] || []).length;
      return n >= need ? null : `registró ${n} de ${need}`;
    }
    if (req.type === 'aire_libre') {
      const nights = (nightsMap[req.id] || []).reduce((a: number, it: any) => a + (it.nightsCount || 1), 0);
      const req10 = req.requiredCount || 10;
      return nights >= req10 ? null : `registró ${nights} de ${req10} noches`;
    }
    if (req.type === 'personales') {
      const n = (personalesMap[req.id] || []).length;
      const req3 = req.requiredCount || 3;
      return n >= req3 ? null : `registró ${n} de ${req3} actividades personales`;
    }
    return null; // requisitos de lista (Ley, Promesa…): no tienen registro aparte
  };

  const setRequirement = async (reqId: string, value: boolean) => {
    setChecks(prev => ({ ...prev, [reqId]: value }));
    setConfirmStep('none');
    await dataService.toggleRequirement(scoutId, stageId, reqId, value);
  };

  const toggleCheck = async (req: any) => {
    if (isBlocked) {
      showAlert('Etapa bloqueada', `${scoutName} todavía no llega a esta etapa: primero debe tener aprobada la anterior. Aquí solo puedes consultar.`);
      return;
    }
    if (!editMode) {
      showAlert('Modo consulta', 'Para marcar o desmarcar requisitos, pulsa primero «Editar requisitos» arriba de la lista.');
      return;
    }
    const newValue = !checks[req.id];
    const falta = newValue ? missingEvidence(req) : null;
    if (falta) {
      // Marcar algo que el joven no registró = convalidarlo. Se pide confirmación.
      showAlert(
        '¿Convalidar sin registro?',
        `«${req.text}»: ${scoutName} ${falta}.\n\nSi lo marcas, quedará como CONVALIDADO por el dirigente, sin evidencias en la app.`,
        [
          { text: 'Sí, convalidar', onPress: () => { setRequirement(req.id, true); } },
          { text: 'Cancelar', style: 'cancel' },
        ]
      );
      return;
    }
    await setRequirement(req.id, newValue);
  };

  const toggleShowDetails = (reqId: string) => {
    setShowCatalogDetails(prev => ({ ...prev, [reqId]: !prev[reqId] }));
  };

  const [confirmStep, setConfirmStep] = useState<'none' | 'approve' | 'reject'>('none');

  const handleApprove = async () => {
    if (isBlocked) return; // no se aprueban etapas a las que el joven aún no llega
    const allChecked = stageTemplate?.requirements.every(req => checks[req.id]);
    
    if (confirmStep === 'none') {
      setConfirmStep(allChecked ? 'approve' : 'reject');
      return;
    }

    // La notificación al scout la envía dataService (antes se mandaba dos veces)
    if (confirmStep === 'reject') {
      const pendientes = (stageTemplate?.requirements || []).filter(req => !checks[req.id]).map(req => req.text);
      const reason = pendientes.length > 0 ? `faltan ${pendientes.length} requisito(s): ${pendientes.slice(0, 5).join('; ')}${pendientes.length > 5 ? '…' : ''}` : undefined;
      await dataService.rejectStage(scoutId, stageId, reason);
      showAlert('Ficha Devuelta', 'Se ha devuelto la ficha al scout para que complete los requisitos faltantes.');
      navigation.goBack();
    } else if (confirmStep === 'approve') {
      await dataService.approveStage(scoutId, stageId);
      showAlert('¡Etapa Aprobada!', 'La etapa ha sido aprobada exitosamente y el scout ha sido notificado.');
      navigation.goBack();
    }
  };

  // El botón dice lo que va a pasar: aprobar si está todo marcado; si falta algo, devolver.
  const allCheckedNow = !!stageTemplate?.requirements.every(req => checks[req.id]);
  const pendingCount = (stageTemplate?.requirements || []).filter(req => !checks[req.id]).length;
  const getButtonText = () => {
    if (confirmStep === 'approve') return '¿Seguro? Toca otra vez para aprobar';
    if (confirmStep === 'reject') return '¿Seguro? Toca otra vez para devolver';
    return allCheckedNow ? 'Aprobar etapa' : 'Devolver etapa';
  };

  if (loading || !stageTemplate) {
    return (
      <View style={[styles.container, { backgroundColor: theme.bg, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: theme.subText }}>Cargando requisitos...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <View style={[styles.header, isDarkMode && { backgroundColor: '#121214', borderBottomWidth: 1, borderBottomColor: '#27272a' }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 6,
              paddingHorizontal: 12,
              borderRadius: 12,
              backgroundColor: isDarkMode ? '#27272a' : '#f1f5f9',
              gap: 6
            }}
            onPress={() => navigateBackOrHome(navigation, 'scouter')}
          >
            <ArrowLeft size={16} color={theme.text} />
            <Text style={{ fontSize: 13, fontWeight: 'bold', color: theme.text }}>Volver al Panel</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.subtitle}>Revisando ficha de:</Text>
        <Text style={styles.title}>{scoutName}</Text>

        {/* BOTONES DE ACCESO A FICHA MÉDICA Y CURRÍCULUM DEL SCOUT */}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <TouchableOpacity
            style={styles.viewDocBtn}
            onPress={() => navigation.navigate('FichaMedica', { targetUserId: scoutId })}
          >
            <Text style={styles.viewDocBtnText}>Ver Ficha Médica</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.viewDocBtn}
            onPress={() => navigation.navigate('CurriculumScout', { targetUserId: scoutId })}
          >
            <Text style={styles.viewDocBtnText}>Ver Currículum Scout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scroll}>
        {isBlocked ? (
          <View style={[styles.banner, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
            <Text style={{ color: theme.text, fontSize: 13, fontWeight: '600' }}>
              Etapa bloqueada: {scoutName} todavía no llega aquí (primero debe tener aprobada la etapa anterior). Solo puedes consultarla; no se puede aprobar ni marcar.
            </Text>
          </View>
        ) : (
          <View style={[styles.banner, { backgroundColor: theme.cardBg, borderColor: editMode ? theme.primary : theme.border }]}>
            <Text style={{ color: theme.text, fontSize: 13 }}>
              {editMode
                ? 'Modo edición: cada toque marca o desmarca el requisito y se guarda al momento. Si desmarcas algo, al pulsar el botón de abajo la etapa se devuelve.'
                : stageStatus === 'Aprobada'
                  ? 'Etapa aprobada. Estás en modo consulta: tocar un requisito no cambia nada.'
                  : 'Modo consulta: revisa los registros. Para marcar o desmarcar algo, pulsa «Editar requisitos».'}
            </Text>
            <Btn
              small
              variant={editMode ? 'secondary' : 'primary'}
              label={editMode ? 'Terminar edición' : 'Editar requisitos'}
              Icon={editMode ? undefined : Pencil}
              onPress={() => setEditMode(e => !e)}
              style={{ alignSelf: 'flex-start' }}
            />
          </View>
        )}

        {stageTemplate.requirements.map(req => {
          const isChecked = checks[req.id];
          const isCatalogReq = req.type === 'basica' || req.type === 'opcional';
          const isCipReq = req.type === 'ciclos' || req.text.toLowerCase().includes('ciclo') || req.text.toLowerCase().includes('cip') || req.text.toLowerCase().includes('6p');
          const isNochesReq = req.type === 'aire_libre' || req.text.toLowerCase().includes('noche');
          const isVidaGrupoReq = req.type === 'vida_grupo' || req.text.toLowerCase().includes('peregrinaje') || req.text.toLowerCase().includes('campamento') || req.text.toLowerCase().includes('proyecto de servicio') || req.text.toLowerCase().includes('vida de grupo');
          const isExpanded = !showCatalogDetails[req.id];
          const totalNightsLogged = (nightsMap[req.id] || []).reduce((acc: number, item: any) => acc + (item.nightsCount || 1), 0);
          const reqVgEntries = vidaGrupoMap[req.id] || [];
          const reqCipSelections = cipSelectionsMap[req.id] || [];
          const isPersonalesReq = req.type === 'personales';
          const reqPersonales = personalesMap[req.id] || [];
          const completedActivities = req.type === 'opcional' ? activitiesByType.opcional : activitiesByType.basica;

          return (
            <View key={req.id} style={{ marginBottom: 10 }}>
              <TouchableOpacity 
                style={[
                  styles.reqRow, 
                  { backgroundColor: theme.cardBg, borderColor: theme.border },
                  // Rosado solo cuando hay un problema real: la etapa fue enviada y este requisito no está cumplido
                  !isChecked && stageStatus === 'En Revision' && { borderColor: theme.errLine, backgroundColor: theme.errSoft }
                ]}
                onPress={() => toggleCheck(req)}
                activeOpacity={editMode && !isBlocked ? 0.7 : 1}
              >
                <CheckMark checked={!!isChecked} locked={isBlocked} error={!isChecked && stageStatus === 'En Revision'} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[
                    styles.reqText, 
                    { color: theme.text },
                  ]}>
                    {req.text}
                  </Text>
                  
                  {isCatalogReq && (
                    <TouchableOpacity 
                      style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}
                      onPress={(e) => {
                        e.stopPropagation();
                        toggleShowDetails(req.id);
                      }}
                    >
                      <BookOpen size={14} color={colors.primary} style={{ marginRight: 4 }} />
                      <Text style={{ fontSize: 12, fontWeight: 'bold', color: theme.accentText }}>
                        {isExpanded
                          ? 'Ocultar actividades realizadas'
                          : isChecked && completedActivities.length === 0
                            ? 'Convalidado (sin actividades registradas)'
                            : `Ver actividades realizadas (${completedActivities.length} de ${req.requiredCount || 0})`}
                      </Text>
                      {isExpanded ? <ChevronUp size={14} color={colors.primary} style={{ marginLeft: 2 }} /> : <ChevronDown size={14} color={colors.primary} style={{ marginLeft: 2 }} />}
                    </TouchableOpacity>
                  )}

                  {isCipReq && (
                    <TouchableOpacity 
                      style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}
                      onPress={(e) => {
                        e.stopPropagation();
                        toggleShowDetails(req.id);
                      }}
                    >
                      <Flag size={14} color={colors.primary} style={{ marginRight: 4 }} />
                      <Text style={{ fontSize: 12, fontWeight: 'bold', color: theme.accentText }}>
                        {isExpanded
                          ? 'Ocultar actividades CIP'
                          : isChecked && reqCipSelections.length === 0
                            ? 'Convalidado (sin CIP registrado)'
                            : `Ver CIP (${reqCipSelections.length} de ${req.requiredCount || 1} acreditados)`}
                      </Text>
                      {isExpanded ? <ChevronUp size={14} color={colors.primary} style={{ marginLeft: 2 }} /> : <ChevronDown size={14} color={colors.primary} style={{ marginLeft: 2 }} />}
                    </TouchableOpacity>
                  )}

                  {isPersonalesReq && (
                    <TouchableOpacity
                      style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}
                      onPress={(e) => {
                        e.stopPropagation();
                        toggleShowDetails(req.id);
                      }}
                    >
                      <Lightbulb size={14} color="#d97706" style={{ marginRight: 4 }} />
                      <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#d97706' }}>
                        {isExpanded
                          ? 'Ocultar actividades personales'
                          : `Ver actividades personales (${reqPersonales.length} de ${req.requiredCount || 3})`}
                      </Text>
                      {isExpanded ? <ChevronUp size={14} color="#d97706" style={{ marginLeft: 2 }} /> : <ChevronDown size={14} color="#d97706" style={{ marginLeft: 2 }} />}
                    </TouchableOpacity>
                  )}

                  {isVidaGrupoReq && (
                    <TouchableOpacity 
                      style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}
                      onPress={(e) => {
                        e.stopPropagation();
                        toggleShowDetails(req.id);
                      }}
                    >
                      <Compass size={14} color={colors.primary} style={{ marginRight: 4 }} />
                      <Text style={{ fontSize: 12, fontWeight: 'bold', color: colors.accentText }}>
                        {isExpanded
                          ? 'Ocultar desglose de Vida de Grupo'
                          : `Ver desglose de registros (${reqVgEntries.length > 0 ? `${reqVgEntries.length} de ${req.requiredCount || 1}` : isChecked ? 'convalidado' : `0 de ${req.requiredCount || 1}`})`}
                      </Text>
                      {isExpanded ? <ChevronUp size={14} color={colors.primary} style={{ marginLeft: 2 }} /> : <ChevronDown size={14} color={colors.primary} style={{ marginLeft: 2 }} />}
                    </TouchableOpacity>
                  )}

                  {isNochesReq && (
                    <TouchableOpacity 
                      style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}
                      onPress={(e) => {
                        e.stopPropagation();
                        setSelectedReqForNoches(req);
                        setShowNochesModal(true);
                      }}
                    >
                      <Moon size={14} color="#0284c7" style={{ marginRight: 4 }} />
                      <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#0284c7' }}>
                        Ver registro de pernoctas ({totalNightsLogged > 0 ? `${totalNightsLogged} de ${req.requiredCount || 10} noches registradas` : isChecked ? `${req.requiredCount || 10} noches convalidadas` : '0 noches registradas'})
                      </Text>
                    </TouchableOpacity>
                  )}

                  {(req.type === 'cursos' || req.type === 'especialidad') && (
                    <View style={{ marginTop: 6 }}>
                      {linkedCertMap[req.id]?.certTitle || linkedCertMap[`${stageId}_${req.id}`]?.certTitle ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <Sparkles size={13} color="#10b981" style={{ marginRight: 4 }} />
                          <Text style={{ fontSize: 12, color: '#10b981', fontWeight: 'bold' }}>
                            Acreditación Vinculada: {linkedCertMap[req.id]?.certTitle || linkedCertMap[`${stageId}_${req.id}`]?.certTitle}
                          </Text>
                        </View>
                      ) : (
                        <Text style={{ fontSize: 12, color: isChecked ? '#b45309' : theme.subText, fontStyle: 'italic' }}>
                          {isChecked ? 'Convalidado (sin certificado vinculado)' : 'Sin especialidad o curso formalmente vinculado'}
                        </Text>
                      )}
                    </View>
                  )}
                </View>
              </TouchableOpacity>

              {/* LISTA DESPLEGABLE DE ACTIVIDADES REALIZADAS */}
              {isCatalogReq && isExpanded && (
                <View style={{ backgroundColor: theme.inputBg, borderWidth: 1, borderColor: theme.border, borderRadius: 12, padding: 12, marginTop: -4, marginLeft: 10, marginRight: 10 }}>
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color: theme.text, marginBottom: 8 }}>
                    Actividades del Catálogo realizadas por {scoutName}:
                  </Text>
                  {completedActivities.length === 0 ? (
                    <Text style={{ fontSize: 12, color: isChecked ? '#b45309' : theme.subText, fontStyle: 'italic' }}>
                      {isChecked
                        ? 'Convalidado por el dirigente: el joven no registró en la app cuáles actividades fueron.'
                        : 'No se registraron actividades específicas del catálogo para este requisito.'}
                    </Text>
                  ) : (
                    completedActivities.map((act, index) => (
                      <View key={act.id} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 }}>
                        <Text style={{ fontSize: 12, fontWeight: 'bold', color: theme.accentText, marginRight: 6 }}>
                          {index + 1}.
                        </Text>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 12, fontWeight: '600', color: theme.text }}>
                            {act.text}
                          </Text>
                          {!!act.subArea && (
                            <Text style={{ fontSize: 12, color: theme.subText }}>
                              Área: {act.subArea}
                            </Text>
                          )}
                        </View>
                      </View>
                    ))
                  )}
                </View>
              )}

              {/* LISTA DESPLEGABLE DE ACTIVIDADES CIP SELECCIONADAS / CONVALIDADAS */}
              {isCipReq && isExpanded && (
                <View style={{ backgroundColor: theme.inputBg, borderWidth: 1, borderColor: theme.border, borderRadius: 12, padding: 12, marginTop: -4, marginLeft: 10, marginRight: 10 }}>
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color: theme.text, marginBottom: 8 }}>
                    CIP acreditados a {scoutName} ({reqCipSelections.length} de {req.requiredCount || 1}):
                  </Text>
                  {reqCipSelections.length === 0 ? (
                    <Text style={{ fontSize: 12, color: isChecked ? '#b45309' : theme.subText, fontStyle: 'italic' }}>
                      {isChecked
                        ? 'Convalidado por el dirigente: no se registró cuál CIP fue.'
                        : 'No hay eventos CIP registrados o convalidados aún.'}
                    </Text>
                  ) : (
                    reqCipSelections.map((cip, index) => (
                      <View key={cip.id || index} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8, backgroundColor: theme.cardBg, padding: 8, borderRadius: 8, borderWidth: 1, borderColor: theme.border }}>
                        <Flag size={16} color={colors.primary} style={{ marginRight: 8, marginTop: 2 }} />
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 12, fontWeight: 'bold', color: theme.text }}>
                            {(cip.title || '').replace(/\[6P\s*/gi, '[CIP ').replace(/\b6P\b/gi, 'CIP')}
                          </Text>
                          <Text style={{ fontSize: 12, color: theme.subText, marginTop: 2 }}>
                            Fecha / Año: {cip.date || 'Sin fecha'} {cip.scope ? `(${cip.scope.toUpperCase()})` : ''}
                          </Text>
                          {cip.description ? (
                            <Text style={{ fontSize: 12, color: theme.subText, fontStyle: 'italic', marginTop: 1 }}>
                              {cip.description.replace(/\b6P\b/gi, 'CIP')}
                            </Text>
                          ) : null}
                          {cip.marcadoPor ? (
                            <Text style={{ fontSize: 12, color: theme.subText, marginTop: 1 }}>Marcado por {cip.marcadoPor}</Text>
                          ) : null}
                          {cip.historico ? (
                            <Text style={{ fontSize: 12, color: '#b45309', fontWeight: 'bold', marginTop: 2 }}>Registro anterior a la app (bajo la Ley Scout)</Text>
                          ) : null}
                        </View>
                      </View>
                    ))
                  )}
                </View>
              )}

              {/* LISTA DESPLEGABLE DE REGISTROS DE VIDA DE GRUPO */}
              {isVidaGrupoReq && isExpanded && (
                <View style={{ backgroundColor: theme.inputBg, borderWidth: 1, borderColor: colors.primary, borderRadius: 12, padding: 12, marginTop: -4, marginLeft: 10, marginRight: 10 }}>
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color: colors.accentText, marginBottom: 8 }}>
                    Desglose de Vida de Grupo ({reqVgEntries.length} de {req.requiredCount || 1} registrados):
                  </Text>
                  {reqVgEntries.length === 0 ? (
                    <Text style={{ fontSize: 12, color: isChecked ? '#b45309' : theme.subText, fontStyle: 'italic' }}>
                      {isChecked
                        ? 'Convalidado por el dirigente: el joven no registró los detalles en la app.'
                        : 'El Scout aún no ha registrado los detalles para este requisito.'}
                    </Text>
                  ) : (
                    reqVgEntries.map((entry, index) => (
                      <View key={entry.id || index} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8, backgroundColor: theme.cardBg, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: theme.border }}>
                        {entry.type === 'peregrinaje' ? (
                          <Compass size={18} color={colors.primary} style={{ marginRight: 8, marginTop: 2 }} />
                        ) : entry.type === 'campamento' ? (
                          <Tent size={18} color="#16a34a" style={{ marginRight: 8, marginTop: 2 }} />
                        ) : (
                          <HeartHandshake size={18} color={colors.primary} style={{ marginRight: 8, marginTop: 2 }} />
                        )}
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 13, fontWeight: 'bold', color: theme.text }}>
                            {entry.title || (entry.type === 'peregrinaje' ? `Peregrinaje ${entry.subtype || ''}` : 'Registro de Vida de Grupo')}
                          </Text>
                          {entry.location ? (
                            <Text style={{ fontSize: 12, color: theme.text, marginTop: 2 }}>
                              Destino / Lugar: <Text style={{ fontWeight: 'bold' }}>{entry.location}</Text>
                            </Text>
                          ) : null}
                          <Text style={{ fontSize: 12, color: theme.subText, marginTop: 1 }}>
                            Fecha: {entry.date || 'Sin fecha'} {entry.subtype ? `• Tipo: ${entry.subtype}` : ''}
                          </Text>
                          {entry.description ? (
                            <Text style={{ fontSize: 12, color: theme.subText, fontStyle: 'italic', marginTop: 2 }}>
                              "{entry.description}"
                            </Text>
                          ) : null}
                        </View>
                      </View>
                    ))
                  )}
                </View>
              )}

              {/* LISTA DESPLEGABLE DE ACTIVIDADES PERSONALES */}
              {isPersonalesReq && isExpanded && (
                <View style={{ backgroundColor: theme.inputBg, borderWidth: 1, borderColor: '#d97706', borderRadius: 12, padding: 12, marginTop: -4, marginLeft: 10, marginRight: 10 }}>
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#d97706', marginBottom: 8 }}>
                    Actividades de creación propia ({reqPersonales.length} de {req.requiredCount || 3}):
                  </Text>
                  {reqPersonales.length === 0 ? (
                    <Text style={{ fontSize: 12, color: theme.subText, fontStyle: 'italic' }}>
                      {isChecked
                        ? 'El Rover marcó este requisito pero no anotó cuáles actividades fueron.'
                        : 'El Rover aún no ha registrado actividades personales.'}
                    </Text>
                  ) : (
                    reqPersonales.map((entry, index) => (
                      <View key={entry.id || index} style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8, backgroundColor: theme.cardBg, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: theme.border }}>
                        <Lightbulb size={18} color="#d97706" style={{ marginRight: 8, marginTop: 2 }} />
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 13, fontWeight: 'bold', color: theme.text }}>{entry.title}</Text>
                          <Text style={{ fontSize: 12, color: theme.subText, marginTop: 1 }}>
                            Fecha: {entry.date || 'Sin fecha'}
                          </Text>
                          {entry.description ? (
                            <Text style={{ fontSize: 12, color: theme.subText, fontStyle: 'italic', marginTop: 2 }}>
                              "{entry.description}"
                            </Text>
                          ) : null}
                        </View>
                      </View>
                    ))
                  )}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* MODAL DE CONSULTA DE NOCHES PARA EL SCOUTER */}
      {selectedReqForNoches && (
        <NochesAireLibreModal
          visible={showNochesModal}
          onClose={() => setShowNochesModal(false)}
          scoutId={scoutId}
          stageId={stageId}
          reqId={selectedReqForNoches.id}
          reqTitle={selectedReqForNoches.text}
          requiredCount={selectedReqForNoches.requiredCount || 10}
          isReadOnly={true}
        />
      )}

      {/* MODAL DE CONSULTA DE VIDA DE GRUPO PARA EL SCOUTER */}
      {selectedReqForVidaGrupo && (
        <VidaGrupoModal
          visible={showVidaGrupoModal}
          onClose={() => setShowVidaGrupoModal(false)}
          scoutId={scoutId}
          stageId={stageId}
          reqId={selectedReqForVidaGrupo.id}
          reqTitle={selectedReqForVidaGrupo.text}
          requiredCount={selectedReqForVidaGrupo.requiredCount || 1}
          isReadOnly={true}
        />
      )}

      {!isBlocked && (
      <View style={[styles.footer, { backgroundColor: theme.cardBg, borderTopColor: theme.border }]}>
        {confirmStep === 'none' && !allCheckedNow && (
          <Text style={{ color: theme.subText, fontSize: 12, textAlign: 'center', marginBottom: 8 }}>
            {pendingCount === 1 ? 'Falta 1 requisito: al devolverla, el joven recibe el aviso con lo que falta.' : `Faltan ${pendingCount} requisitos: al devolverla, el joven recibe el aviso con lo que falta.`}
          </Text>
        )}
        <Btn
          block
          variant={(confirmStep === 'none' ? allCheckedNow : confirmStep === 'approve') ? 'primary' : 'danger'}
          Icon={(confirmStep === 'none' ? allCheckedNow : confirmStep === 'approve') ? CheckCircle : Undo2}
          label={getButtonText()}
          onPress={handleApprove}
        />
      </View>
      )}
    </View>
  );
}

const styles = liveStyles(() => StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 16, backgroundColor: colors.primary, alignItems: 'center', borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  title: { fontSize: 22, fontWeight: '700', color: colors.onPrimary },
  subtitle: { fontSize: 14, color: colors.onPrimary, opacity: 0.9, marginBottom: 4 },
  scroll: { flex: 1, padding: 20 },
  instructionText: { fontSize: 14, marginBottom: 20, fontStyle: 'italic', textAlign: 'center' },
  banner: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 16, gap: 10 },
  editBtn: { alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 12 },
  editBtnText: { color: colors.onPrimary, fontWeight: 'bold', fontSize: 13 },
  reqRow: { 
    flexDirection: 'row', alignItems: 'center', 
    padding: 16, borderRadius: 16, marginBottom: 8, gap: 12,
    borderWidth: 1
  },
  reqRowError: { borderColor: colors.error, backgroundColor: '#fef2f2' },
  reqRowErrorDark: { borderColor: '#ef4444', backgroundColor: '#450a0a' },
  reqText: { fontSize: 14, fontWeight: '600', flex: 1 },
  reqTextError: { color: colors.error, textDecorationLine: 'line-through' },
  footer: { padding: 16, borderTopWidth: 1 },
  approveButton: { backgroundColor: '#16a34a', padding: 16, borderRadius: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  approveButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
  viewDocBtn: { backgroundColor: 'rgba(255, 255, 255, 0.18)', minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 12 },
  viewDocBtnText: { color: colors.onPrimary, fontWeight: '600', fontSize: 13 }
}));
