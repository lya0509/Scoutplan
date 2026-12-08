import React, { useState, useMemo, useEffect } from 'react';
import { liveStyles } from '../theme/liveStyles';
import { colors } from '../theme/colors';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Platform,
  Linking
} from 'react-native';
import {
  BookOpen,
  Search,
  Download,
  Eye,
  X,
  FileText,
  CheckCircle,
  ExternalLink,
  Filter,
  Layers,
  FileCode,
  ArrowLeft,
  Globe,
  Award,
  WifiOff,
  CloudDownload,
  Trash2
} from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useModalBackHandler } from '../hooks/useBackHandler';
import { SCOUT_DOCUMENTS, ScoutDocument } from '../data/documentsData';
import {
  SCOUT_SPECIALTIES,
  SPECIALTY_CATEGORIES,
  ScoutSpecialty,
  SpecialtyCategoryId
} from '../data/specialtiesData';
import { showAlert } from '../utils/alert';
import { navigateBackOrHome } from '../utils/navigationHelper';
import HelpFloatingFAB from '../components/HelpFloatingFAB';
import {
  appPdfUrl,
  getOfflineDocUrls,
  isDocOffline,
  saveDocOffline,
  removeDocOffline,
  saveDocsOffline,
} from '../lib/offline/offlineDocs';
import { isOnline } from '../lib/offline/net';
import PdfViewer from '../components/PdfViewer';

const CATEGORIES = [
  { id: 'todos', label: 'Todos los Documentos', icon: Layers },
  { id: 'especialidades', label: 'Especialidades (39)', icon: Award },
  { id: 'adelanto', label: 'Adelanto e Insignias', icon: BookOpen },
  { id: 'iniciativas', label: 'Programas e Iniciativas', icon: Globe },
  { id: 'manuales', label: 'Manuales Técnicos', icon: FileText },
  { id: 'reglamentos', label: 'Reglamentos ASV', icon: FileCode },
  { id: 'formacion', label: 'Formación de Adultos', icon: CheckCircle },
];

export default function DocumentosScreen({ navigation, route }: any) {
  const { isDarkMode, theme, primaryColor } = useTheme();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(route?.params?.category || 'todos');
  const [specialtySubCategory, setSpecialtySubCategory] = useState<SpecialtyCategoryId>('todos');
  const [selectedDoc, setSelectedDoc] = useState<ScoutDocument | null>(null);
  const [viewModalVisible, setViewModalVisible] = useState(false);

  useEffect(() => {
    if (route?.params?.category) {
      setSelectedCategory(route.params.category);
    }
  }, [route?.params?.category]);

  // Soporte universal para gestos de retroceso en Android, iOS y PWA
  useModalBackHandler(viewModalVisible, () => setViewModalVisible(false));

  // --- Guías disponibles sin internet ---
  const offlineSupported = Platform.OS === 'web' && typeof window !== 'undefined' && 'caches' in window;
  const [offlineSet, setOfflineSet] = useState<Set<string>>(new Set());
  const [busyUrls, setBusyUrls] = useState<Set<string>>(new Set());
  const [bulk, setBulk] = useState<{ done: number; total: number } | null>(null);
  const stopBulkRef = React.useRef(false);

  const allPdfUrls = useMemo(
    () => [...SCOUT_DOCUMENTS.map(d => d.pdfUrl), ...SCOUT_SPECIALTIES.map(s => s.pdfUrl)].filter(Boolean),
    []
  );
  const offlineCount = allPdfUrls.filter(u => isDocOffline(offlineSet, u)).length;

  const refreshOffline = async () => setOfflineSet(await getOfflineDocUrls());
  useEffect(() => { if (offlineSupported) refreshOffline(); }, []);

  const toggleOffline = async (url: string) => {
    if (busyUrls.has(url)) return;
    const saved = isDocOffline(offlineSet, url);
    if (!saved && !isOnline()) {
      showAlert('Sin conexión', 'Necesitas internet para descargar la guía. Cuando la tengas guardada podrás abrirla sin conexión.');
      return;
    }
    setBusyUrls(prev => new Set(prev).add(url));
    try {
      if (saved) await removeDocOffline(url);
      else await saveDocOffline(url);
    } catch (e: any) {
      showAlert('No se pudo descargar', e?.message || 'Inténtalo de nuevo con internet.');
    } finally {
      setBusyUrls(prev => { const n = new Set(prev); n.delete(url); return n; });
      refreshOffline();
    }
  };

  const downloadAllOffline = async () => {
    if (bulk) {
      stopBulkRef.current = true;
      return;
    }
    if (!isOnline()) {
      showAlert('Sin conexión', 'Conéctate a internet (de preferencia Wi-Fi) para descargar las guías.');
      return;
    }
    stopBulkRef.current = false;
    setBulk({ done: 0, total: 0 });
    const res = await saveDocsOffline(allPdfUrls, (done, total) => setBulk({ done, total }), () => stopBulkRef.current);
    setBulk(null);
    await refreshOffline();
    if (res.failed.length > 0) {
      showAlert('Descarga incompleta', `${res.failed.length} guía(s) no se pudieron descargar. Vuelve a intentarlo más tarde.`);
    } else if (!stopBulkRef.current) {
      showAlert('¡Guías descargadas!', 'Ya puedes abrir todas las guías sin internet.');
    }
  };

  const renderOfflineToggle = (url: string) => {
    if (!offlineSupported || !url) return null;
    const saved = isDocOffline(offlineSet, url);
    const busy = busyUrls.has(url);
    return (
      <TouchableOpacity
        onPress={() => toggleOffline(url)}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel={saved ? 'Disponible sin internet. Toca para quitar la descarga' : 'Guardar esta guía para usarla sin internet'}
        style={[styles.offlineToggle, { borderColor: saved ? '#16a34a55' : theme.border, backgroundColor: saved ? (isDarkMode ? '#052e16' : '#f0fdf4') : 'transparent' }]}
      >
        {saved ? <CheckCircle size={14} color="#16a34a" /> : <CloudDownload size={14} color={theme.subText} />}
        <Text style={[styles.offlineToggleText, { color: saved ? '#16a34a' : theme.subText }]}>
          {busy ? 'Descargando…' : saved ? 'Disponible sin internet' : 'Guardar para usar sin internet'}
        </Text>
        {saved && !busy && <Trash2 size={13} color={theme.subText} style={{ marginLeft: 'auto' }} />}
      </TouchableOpacity>
    );
  };

  const filteredDocs = useMemo(() => {
    return SCOUT_DOCUMENTS.filter(doc => {
      const matchesCategory =
        selectedCategory === 'todos' || doc.category === selectedCategory;
      const matchesSearch =
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  const filteredSpecialties = useMemo(() => {
    return SCOUT_SPECIALTIES.filter(spec => {
      const matchesSub =
        specialtySubCategory === 'todos' || spec.category === specialtySubCategory;
      const matchesSearch =
        spec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        spec.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        spec.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSub && matchesSearch;
    });
  }, [searchQuery, specialtySubCategory]);

  const handleOpenDoc = (doc: ScoutDocument) => {
    setSelectedDoc(doc);
    setViewModalVisible(true);
  };

  const handleOpenSpecialty = (spec: ScoutSpecialty) => {
    setSelectedDoc({
      id: spec.id,
      title: spec.title,
      category: 'adelanto',
      categoryLabel: spec.categoryLabel,
      description: spec.description,
      badgeIcon: spec.icon,
      size: 'Guía Oficial ASV',
      pdfUrl: spec.pdfUrl,
      targetUnit: 'todos'
    });
    setViewModalVisible(true);
  };

  const handleDownloadDoc = (doc: ScoutDocument) => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const a = document.createElement('a');
      a.href = appPdfUrl(doc.pdfUrl);
      a.download = `${doc.title}.pdf`;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      Linking.openURL(appPdfUrl(doc.pdfUrl)).catch(() => {
        showAlert('Descarga', 'Abriendo documento en el navegador...');
      });
    }
  };

  const handleDownloadSpecialty = (spec: ScoutSpecialty) => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const a = document.createElement('a');
      a.href = appPdfUrl(spec.pdfUrl);
      a.download = `Especialidad_${spec.title.replace(/\s+/g, '_')}.pdf`;
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      Linking.openURL(appPdfUrl(spec.pdfUrl)).catch(() => {
        showAlert('Descarga', 'Abriendo guía oficial en el navegador...');
      });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView
        style={[styles.container, { backgroundColor: theme.bg }]}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Cabecera Principal */}
        <View style={[styles.headerBanner, { backgroundColor: isDarkMode ? '#18181b' : primaryColor }]}>
          {navigation?.canGoBack?.() && (
            <TouchableOpacity
              style={{
                alignSelf: 'flex-start',
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 5,
                paddingHorizontal: 10,
                borderRadius: 8,
                backgroundColor: 'rgba(0,0,0,0.2)',
                marginBottom: 10,
                gap: 6
              }}
              onPress={() => navigateBackOrHome(navigation, user?.role)}
            >
              <ArrowLeft size={16} color="#ffffff" />
              <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#ffffff' }}>Volver</Text>
            </TouchableOpacity>
          )}
          <View style={styles.headerIconCircle}>
            <BookOpen size={28} color="#ffffff" />
          </View>
          <Text style={[styles.headerTitle, { color: isDarkMode ? '#ffffff' : theme.onPrimary }]}>Biblioteca y Documentos Scout</Text>
          <Text style={[styles.headerSubtitle, { color: isDarkMode ? 'rgba(255,255,255,0.85)' : theme.onPrimary }]}>
            Consulta y descarga todas las Guías de Insignias, Manuales de Campismo y Reglamentos Oficiales de la ASV.
          </Text>
        </View>

        {/* Barra de Búsqueda */}
        <View style={styles.searchSection}>
          <View style={[styles.searchBar, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
            <Search size={18} color={theme.subText} style={{ marginRight: 8 }} />
            <TextInput
              style={[styles.searchInput, { color: theme.text }]}
              placeholder="Buscar por nombre de insignia, manual o reglamento..."
              placeholderTextColor={theme.subText}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={{ padding: 4 }}>
                <X size={16} color={theme.subText} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Panel: guías sin internet */}
        {offlineSupported && (
          <View style={{ paddingHorizontal: 16, marginBottom: 14 }}>
            <View style={[styles.offlinePanel, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={[styles.offlinePanelIcon, { backgroundColor: primaryColor + '18' }]}>
                  <WifiOff size={18} color={primaryColor} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, fontWeight: '800', color: theme.text }}>Guías sin internet</Text>
                  <Text style={{ fontSize: 12, color: theme.subText, marginTop: 1 }}>
                    {offlineCount} de {allPdfUrls.length} guardadas en este teléfono
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={downloadAllOffline}
                  accessibilityRole="button"
                  style={[styles.offlinePanelBtn, { backgroundColor: bulk ? (isDarkMode ? '#3f3f46' : '#e5e7eb') : primaryColor }]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '800', color: bulk ? theme.text : theme.onPrimary }}>
                    {bulk ? 'Detener' : offlineCount >= allPdfUrls.length ? 'Actualizar' : 'Descargar todas'}
                  </Text>
                </TouchableOpacity>
              </View>
              {bulk && (
                <View style={{ marginTop: 10 }}>
                  <View style={[styles.progressTrack, { backgroundColor: isDarkMode ? '#27272a' : '#e5e7eb' }]}>
                    <View style={[styles.progressFill, { backgroundColor: primaryColor, width: `${bulk.total ? Math.round((bulk.done / bulk.total) * 100) : 0}%` as any }]} />
                  </View>
                  <Text style={{ fontSize: 12, color: theme.subText, marginTop: 4 }}>
                    Descargando {bulk.done} de {bulk.total}… (unos 56 MB en total, mejor con Wi-Fi)
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Banner Acceso a Especialidades Oficiales */}
        <View style={{ paddingHorizontal: 16, marginBottom: 14 }}>
          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: isDarkMode ? colors.accentSoft : colors.accentSoft,
              borderColor: colors.primary,
              borderWidth: 1.5,
              borderRadius: 16,
              padding: 14,
              gap: 12,
              shadowColor: colors.primary,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 2
            }}
            onPress={() => setSelectedCategory('especialidades')}
            activeOpacity={0.8}
          >
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' }}>
              <Award size={24} color={colors.onPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '800', color: isDarkMode ? colors.accentText : colors.accentText }}>
                Especialidades Scout Oficiales (ASV)
              </Text>
              <Text style={{ fontSize: 12, color: theme.subText, marginTop: 2 }}>
                {selectedCategory === 'especialidades' 
                  ? 'Catálogo curricular activo con 39 guías oficiales y 8 áreas de desarrollo.'
                  : 'Toca aquí para ver las 39 guías de especialidades organizadas por áreas en esta sección.'}
              </Text>
            </View>
            <Award size={18} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Categorías / Pestañas de Filtro */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
        >
          {CATEGORIES.map(cat => {
            const isSelected = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryPill,
                  {
                    backgroundColor: isSelected
                      ? primaryColor
                      : isDarkMode
                      ? '#27272a'
                      : '#ffffff',
                    borderColor: isSelected ? primaryColor : theme.border,
                  },
                ]}
                onPress={() => setSelectedCategory(cat.id)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    {
                      color: isSelected ? theme.onPrimary : theme.text,
                      fontWeight: isSelected ? 'bold' : '500',
                    },
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* SUBMENÚ DE ÁREAS DE ESPECIALIDADES */}
        {selectedCategory === 'especialidades' && (
          <View style={{ marginTop: 4, marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 8 }}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: theme.subText, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Submenú de Áreas Oficiales (ASV):
              </Text>
              <TouchableOpacity
                onPress={() => {
                  const url = 'https://scouts.org.ve/especialidades/';
                  if (Platform.OS === 'web' && typeof window !== 'undefined') {
                    window.open(url, '_blank');
                  } else {
                    Linking.openURL(url);
                  }
                }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
              >
                <Globe size={13} color={primaryColor} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: theme.accentText }}>Sitio ASV</Text>
                <ExternalLink size={11} color={primaryColor} />
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
            >
              {SPECIALTY_CATEGORIES.map(subCat => {
                const isSubSelected = specialtySubCategory === subCat.id;
                const count = subCat.id === 'todos'
                  ? SCOUT_SPECIALTIES.length
                  : SCOUT_SPECIALTIES.filter(s => s.category === subCat.id).length;

                return (
                  <TouchableOpacity
                    key={subCat.id}
                    style={[
                      styles.categoryPill,
                      {
                        backgroundColor: isSubSelected
                          ? colors.primary
                          : isDarkMode
                          ? '#27272a'
                          : '#ffffff',
                        borderColor: isSubSelected ? colors.primary : theme.border,
                        paddingVertical: 6,
                        paddingHorizontal: 12,
                      },
                    ]}
                    onPress={() => setSpecialtySubCategory(subCat.id)}
                    activeOpacity={0.8}
                  >
                    <Text style={{ fontSize: 13, marginRight: 6 }}>{subCat.icon}</Text>
                    <Text
                      style={[
                        styles.categoryPillText,
                        {
                          color: isSubSelected ? theme.onPrimary : theme.text,
                          fontWeight: isSubSelected ? '700' : '500',
                          fontSize: 12,
                        },
                      ]}
                    >
                      {subCat.label} ({count})
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Lista de Documentos o Especialidades */}
        <View style={styles.docsList}>
          {selectedCategory === 'especialidades' ? (
            filteredSpecialties.length === 0 ? (
              <View style={[styles.emptyState, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                <Filter size={36} color={theme.subText} style={{ marginBottom: 10 }} />
                <Text style={[styles.emptyStateTitle, { color: theme.text }]}>No se encontraron especialidades</Text>
                <Text style={[styles.emptyStateDesc, { color: theme.subText }]}>
                  Intenta con otra palabra clave o selecciona otra área en el submenú superior.
                </Text>
              </View>
            ) : (
              filteredSpecialties.map(spec => (
                <View
                  key={spec.id}
                  style={[styles.docCard, { backgroundColor: theme.cardBg, borderColor: theme.border, borderLeftWidth: 4, borderLeftColor: spec.color }]}
                >
                  <View style={styles.docCardHeader}>
                    <View style={[styles.docIconBox, { backgroundColor: `${spec.color}18`, borderColor: `${spec.color}40`, borderWidth: 1 }]}>
                      <Text style={{ fontSize: 26 }}>{spec.icon}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={styles.badgeRow}>
                        <View style={[styles.categoryBadge, { backgroundColor: `${spec.color}20` }]}>
                          <Text style={[styles.categoryBadgeText, { color: spec.color }]}>
                            {spec.categoryIcon} {spec.categoryLabel}
                          </Text>
                        </View>
                        <View style={[styles.categoryBadge, { backgroundColor: isDarkMode ? '#27272a' : '#f1f5f9' }]}>
                          <Text style={[styles.categoryBadgeText, { color: isDarkMode ? '#94a3b8' : '#64748b' }]}>
                            Oficial ASV
                          </Text>
                        </View>
                      </View>
                      <Text style={[styles.docTitle, { color: theme.text }]}>{spec.title}</Text>
                    </View>
                  </View>

                  <Text style={[styles.docDescription, { color: theme.subText }]}>{spec.description}</Text>

                  <View style={[styles.metaRow, { borderTopColor: isDarkMode ? '#27272a' : '#f1f5f9' }]}>
                    <View style={styles.metaItem}>
                      <Text style={[styles.metaLabel, { color: theme.subText }]}>Área:</Text>
                      <Text style={[styles.metaValue, { color: theme.text }]}>{spec.categoryLabel}</Text>
                    </View>
                    <View style={styles.metaDivider} />
                    <View style={styles.metaItem}>
                      <Text style={[styles.metaLabel, { color: theme.subText }]}>Formato:</Text>
                      <Text style={[styles.metaValue, { color: '#16a34a', fontWeight: 'bold' }]}>Guía PDF</Text>
                    </View>
                  </View>

                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={[styles.viewBtn, { backgroundColor: isDarkMode ? '#27272a' : '#f1f5f9', borderColor: theme.border }]}
                      onPress={() => handleOpenSpecialty(spec)}
                      activeOpacity={0.8}
                    >
                      <Eye size={16} color={primaryColor} style={{ marginRight: 6 }} />
                      <Text style={[styles.viewBtnText, { color: theme.accentText }]}>Visualizar Guía</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.downloadBtn, { backgroundColor: primaryColor }]}
                      onPress={() => handleDownloadSpecialty(spec)}
                      activeOpacity={0.8}
                    >
                      <Download size={16} color={colors.onPrimary} style={{ marginRight: 6 }} />
                      <Text style={[styles.downloadBtnText, { color: theme.onPrimary }]}>Descargar PDF</Text>
                    </TouchableOpacity>
                  </View>
                  {renderOfflineToggle(spec.pdfUrl)}
                </View>
              ))
            )
          ) : filteredDocs.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
              <Filter size={36} color={theme.subText} style={{ marginBottom: 10 }} />
              <Text style={[styles.emptyStateTitle, { color: theme.text }]}>
                {selectedCategory === 'manuales' ? 'Manuales Técnicos en Preparación' : 'No se encontraron documentos'}
              </Text>
              <Text style={[styles.emptyStateDesc, { color: theme.subText }]}>
                {selectedCategory === 'manuales'
                  ? 'Próximamente se publicarán manuales técnicos oficiales (como manuales de vestimenta, campismo, etc.).'
                  : 'Intenta con otra palabra clave o selecciona otra categoría.'}
              </Text>
            </View>
          ) : (
            filteredDocs.map(doc => (
              <View
                key={doc.id}
                style={[styles.docCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}
              >
                {/* Header de la tarjeta */}
                <View style={styles.docCardHeader}>
                  <View style={styles.docIconBox}>
                    <Text style={{ fontSize: 26 }}>{doc.badgeIcon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.badgeRow}>
                      <View
                        style={[
                          styles.categoryBadge,
                          { backgroundColor: primaryColor + '18' },
                        ]}
                      >
                        <Text style={[styles.categoryBadgeText, { color: theme.accentText }]}>
                          {doc.categoryLabel}
                        </Text>
                      </View>
                    </View>
                    <Text style={[styles.docTitle, { color: theme.text }]}>{doc.title}</Text>
                  </View>
                </View>

                {/* Descripción */}
                <Text style={[styles.docDescription, { color: theme.subText }]}>{doc.description}</Text>

                {/* Ficha de Metadatos */}
                <View style={[styles.metaRow, { borderTopColor: isDarkMode ? '#27272a' : '#f1f5f9' }]}>
                  <View style={styles.metaItem}>
                    <Text style={[styles.metaLabel, { color: theme.subText }]}>Acceso:</Text>
                    <Text style={[styles.metaValue, { color: theme.text }]}>Todos los Scouts</Text>
                  </View>
                  <View style={styles.metaDivider} />
                  <View style={styles.metaItem}>
                    <Text style={[styles.metaLabel, { color: theme.subText }]}>Tamaño:</Text>
                    <Text style={[styles.metaValue, { color: theme.text }]}>{doc.size}</Text>
                  </View>
                  <View style={styles.metaDivider} />
                  <View style={styles.metaItem}>
                    <Text style={[styles.metaLabel, { color: theme.subText }]}>Formato:</Text>
                    <Text style={[styles.metaValue, { color: '#16a34a', fontWeight: 'bold' }]}>PDF Oficial</Text>
                  </View>
                </View>

                {/* Botones de Acción */}
                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={[styles.viewBtn, { backgroundColor: isDarkMode ? '#27272a' : '#f1f5f9', borderColor: theme.border }]}
                    onPress={() => handleOpenDoc(doc)}
                    activeOpacity={0.8}
                  >
                    <Eye size={16} color={primaryColor} style={{ marginRight: 6 }} />
                    <Text style={[styles.viewBtnText, { color: theme.accentText }]}>Visualizar Guía</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.downloadBtn, { backgroundColor: primaryColor }]}
                    onPress={() => handleDownloadDoc(doc)}
                    activeOpacity={0.8}
                  >
                    <Download size={16} color={colors.onPrimary} style={{ marginRight: 6 }} />
                    <Text style={[styles.downloadBtnText, { color: theme.onPrimary }]}>Descargar PDF</Text>
                  </TouchableOpacity>
                </View>
                {renderOfflineToggle(doc.pdfUrl)}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* MODAL VISOR INTERACTIVO DE DOCUMENTO */}
      <Modal visible={viewModalVisible} animationType="slide" transparent onRequestClose={() => setViewModalVisible(false)}>
        <View style={styles.viewerModalOverlay}>
          <View style={[styles.viewerModalCard, { backgroundColor: isDarkMode ? '#18181b' : '#ffffff', borderColor: theme.border }]}>
            {/* Header del Visor */}
            <View style={[styles.viewerHeader, { borderBottomColor: theme.border }]}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={[styles.viewerTitle, { color: theme.text }]} numberOfLines={1}>
                  {selectedDoc?.title}
                </Text>
                <Text style={[styles.viewerSub, { color: theme.subText }]}>
                  {selectedDoc?.categoryLabel} • {selectedDoc?.size} • Documento Oficial
                </Text>
              </View>
              <TouchableOpacity onPress={() => setViewModalVisible(false)} style={styles.viewerCloseBtn}>
                <X size={20} color={theme.subText} />
              </TouchableOpacity>
            </View>

            {/* Contenido / Vista Previa del PDF */}
            <View style={[styles.viewerContent, { backgroundColor: isDarkMode ? '#09090b' : '#f8fafc' }]}>
              {Platform.OS === 'web' && selectedDoc ? (
                <PdfViewer url={appPdfUrl(selectedDoc.pdfUrl)} title={selectedDoc.title} />
              ) : (
                <View style={styles.nativeFallbackBox}>
                  <Text style={{ fontSize: 44, marginBottom: 12 }}>{selectedDoc?.badgeIcon}</Text>
                  <Text style={[styles.fallbackTitle, { color: theme.text }]}>{selectedDoc?.title}</Text>
                  <Text style={[styles.fallbackDesc, { color: theme.subText }]}>{selectedDoc?.description}</Text>
                  <Text style={[styles.fallbackNote, { color: '#16a34a' }]}>
                    ✓ Listo para visualización y lectura offline
                  </Text>
                </View>
              )}
            </View>

            {/* Footer de Acciones del Visor */}
            <View style={[styles.viewerFooter, { borderTopColor: theme.border }]}>
              <TouchableOpacity
                style={[styles.viewerActionSecondary, { borderColor: theme.border }]}
                onPress={() => {
                  if (selectedDoc) handleDownloadDoc(selectedDoc);
                }}
              >
                <ExternalLink size={16} color={theme.text} style={{ marginRight: 6 }} />
                <Text style={[styles.viewerActionSecondaryText, { color: theme.text }]}>Abrir en Pantalla Completa</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.viewerActionPrimary, { backgroundColor: primaryColor }]}
                onPress={() => {
                  if (selectedDoc) handleDownloadDoc(selectedDoc);
                }}
              >
                <Download size={16} color={colors.onPrimary} style={{ marginRight: 6 }} />
                <Text style={styles.viewerActionPrimaryText}>Descargar a tu Dispositivo</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* BOTÓN FLOTANTE DE AYUDA Y REPORTES */}
      <HelpFloatingFAB />
    </View>
  );
}

const styles = liveStyles(() => StyleSheet.create({
  container: {
    flex: 1,
  },
  offlinePanel: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
  },
  offlinePanelIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  offlinePanelBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    minHeight: 36,
    justifyContent: 'center',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
  },
  offlineToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 36,
  },
  offlineToggleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  headerBanner: {
    padding: 24,
    paddingTop: 30,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.88)',
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 500,
  },
  searchSection: {
    paddingHorizontal: 16,
    marginTop: -16,
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    height: 48,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    height: '100%',
  },
  categoriesScroll: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 8,
  },
  categoryPill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryPillText: {
    fontSize: 12,
  },
  docsList: {
    padding: 16,
    gap: 14,
  },
  docCard: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  docCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  docIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  docTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    lineHeight: 20,
  },
  docDescription: {
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    marginBottom: 14,
  },
  metaItem: {
    flex: 1,
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 12,
    textTransform: 'uppercase',
    fontWeight: '600',
    marginBottom: 2,
  },
  metaValue: {
    fontSize: 12,
    fontWeight: '600',
  },
  metaDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  viewBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  viewBtnText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  downloadBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
  },
  downloadBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyState: {
    padding: 30,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  emptyStateDesc: {
    fontSize: 12,
    textAlign: 'center',
  },

  viewerModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  viewerModalCard: {
    width: '100%',
    maxWidth: 820,
    height: '92%',
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  viewerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  viewerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  viewerSub: {
    fontSize: 12,
    marginTop: 2,
  },
  viewerCloseBtn: {
    padding: 6,
  },
  viewerContent: {
    flex: 1,
    padding: 8,
  },
  nativeFallbackBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  fallbackTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  fallbackDesc: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
    maxWidth: 460,
  },
  fallbackNote: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  viewerFooter: {
    flexDirection: 'row',
    gap: 10,
    padding: 16,
    borderTopWidth: 1,
  },
  viewerActionSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  viewerActionSecondaryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  viewerActionPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
  },
  viewerActionPrimaryText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
}));
