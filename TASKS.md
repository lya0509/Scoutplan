# TASKS.md — Plan Progresivo Scout ASV (Orquesta Multi-IA · Argon Bloqueado)

> **Rama activa:** `fase-a1-cimientos`
> **Política FinOps:** `[NEON]` (Director), `[HYDROGEN]` (UI rápida), `[QWEN-CODE]` / `[QWEN-TEXT]` (tareas mecánicas `$0`). **Argon bloqueado.**

## Estado de Fases
- [x] **Gate 0**: Contraste Manada 102/102 E2E, Graphify, `docs/A1-cimientos.md` y merge a `main`.
- [x] **A1.1**: `supabase_a1_cimientos.sql` + 6 tests RLS en `tests/sql/run.mjs`.
- [x] **A1.2**: Edades sin solapes (`unitTemplates.ts`), cuarentena `403` (`outbox.ts`), `sex` en `RegisterScreen.tsx`.
- [x] **A1.3**: `familyService.ts` + `RepresentanteDashboardScreen.tsx` + ruta `/representante`.
- [x] **A2.1**: `transferService.ts` + `MisCaminosScreen.tsx` + ruta `/mis-caminos`.

## Tareas Atómicas Activas (Cierre A1 + A2)

| ID | Etiqueta | Archivos Exactos | Alcance (In-Scope) | Verificación | Estado |
|---|---|---|---|---|---|
| **A1-04** | `[HYDROGEN]` | `src/screens/MisCaminosScreen.tsx`, `src/navigation/DrawerNavigator.tsx` | Botón volver en `MisCaminosScreen` + enlace «Mis Caminos» en el Drawer. | `tsc` + QA en vivo `/mis-caminos` | 🔄 En progreso |
| **A1-05** | `[HYDROGEN]` | `src/screens/RegisterScreen.tsx` | Selector «Joven Scout / Representante» en registro (`role: 'scout' | 'representante'`). | `tsc` + QA en vivo `/registro` | 🔄 En progreso |
| **A2-02** | `[NEON]` | `src/components/UnitTransferModal.tsx`, `scripts/graphify.js` | Modal reutilizable de Paso de Unidad (Jefatura propone/cancela/anula; Scouter destino acepta). | `tsc` + `npm run graphify` | ⏳ Pendiente |
| **QA-01** | `[NEON]` | Todo el repo | `tsc --noEmit`, `test:unit`, `test:sql`, `graphify`, `test:e2e` + recorrido en vivo en navegador Antigravity. | 100% PASS | ⏳ Pendiente |

## Próximas Fases (Backlog)
- **A3 · Manada**: Etapas oficiales en `unitTemplates.ts`, migrar 9 archivos a `getStagesForUnit()`, seisenas y PDF por seisena.
- **A4 · Tropa**: Etapas oficiales, patrullas con cargos/migración y formulario de cesión de cuenta.
- **A5 · Caminantes** & **A6 · Clan completo**: Cargos y Comunidad Activa.
- **Parte B**: Noticias, eventos con inscripción/cupos, cursos/Insignia de Madera y Red de Jóvenes.

## Hallazgos y Detalles Detectados en QA (Listado Vivo)

| ID | Severidad | Pantalla / Módulo | Hallazgo exacto | Estado |
|---|---|---|---|---|
| **QA-H01** | 🟡 Medio (Multi-grupo) | `QuarterlyPlanScreen.tsx` | El subtítulo muestra `GRUPO SCOUT ORIÓN #84` fijo en lugar de `user.group_name` (en `QA Pruebas` debería mostrar `QA Pruebas`). | ✅ Corregido |
| **QA-H02** | 🟢 Menor (Contraste Manada) | `ProgramaScoutScreen.tsx` | Botón `+ Nuevo Programa` usa texto blanco sobre amarillo de Manada en lugar de `theme.onPrimary`. | ✅ Corregido |
| **QA-H03** | 🟢 Menor (Contraste Manada) | `QuarterlyPlanScreen.tsx` | Chips activos `Edición` y `MANADA` usan texto blanco sobre amarillo en lugar de `theme.onPrimary`. | ✅ Corregido |
| **QA-H04** | 🟢 Menor (React DOM) | `PlanProgresivoScreen.tsx` | Warning en consola web: `<button> cannot be a descendant of <button>` en tarjetas de etapa con botones internos (`Ver celebración` / `Descargar video`). | ⏳ Pendiente |
| **QA-H05** | 🟢 Menor (Accesibilidad) | `RegisterScreen.tsx` | Los botones `role="radio"` de `Sexo` y `Tipo de cuenta` no exponen `aria-checked` en web (`react-native-web`). | ⏳ Pendiente |
| **QA-H06** | 🟡 Medio (Seguridad Supabase) | Supabase Advisors (Prod) | 3 funciones con `search_path` mutable (ya incluido en `supabase_a1_cimientos.sql`), triggers `SECURITY DEFINER` con `EXECUTE` para `anon` y *Leaked Password Protection* desactivada en Auth. | ⏳ Pendiente de aplicar en BD |
| **QA-H07** | 🟢 Menor (Contraste Manada) | `HelpFloatingFAB.tsx` | El botón flotante `?` muestra icono blanco sobre amarillo de Manada (claro y oscuro); debe usar `theme.onPrimary`. | ✅ Corregido |
| **QA-H08** | 🟢 Menor (Contraste Manada) | `CertificateUploadScreen.tsx` | El icono `<UploadCloud>` dentro de `Agregar Acreditación` es blanco sobre amarillo de Manada; debe usar `colors.onPrimary`. | ✅ Corregido |
| **QA-H09** | 🟢 Menor (UI Duplicada) | `CalendarScreen.tsx` | Botón circular de Luna (modo oscuro) duplicado en el subheader junto a la campanita (ya existe en la barra superior). | ⏳ Pendiente |
| **QA-H10** | 🟢 Menor (Copy / Icono) | `ProfileScreen.tsx` | Muestra `"Grupo QA Pruebas"` (antepone `"Grupo "` automáticamente) e icono de comprobante en amarillo claro sobre blanco. | ⏳ Pendiente |
| **QA-H11** | 🟠 Bug Funcional | `ComisionadoDashboardScreen.tsx` | En la lista expandida del grupo, los usuarios `comisionado_distrital` salen etiquetados como `"Scout"` en vez de `"Comisionado Distrital"`. | ✅ Corregido |
| **QA-H12** | 🟠 Bug Funcional | `ComisionadoDashboardScreen.tsx` | Desfase de conteo de Dirigentes: el KPI muestra `3 Dirigentes` (`5 miembros totales`), pero la cabecera del grupo muestra `2 Scouts • 1 Dirigentes` (y pluralización `"1 Dirigentes"` + `"Qa Pruebas"` en subtítulo + botón `Cerrar Sesión Territorial` duplicado). | ✅ Corregido |

