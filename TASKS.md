# TASKS.md — Plan Progresivo Scout ASV (Orquesta Multi-IA · Argon Bloqueado)

> **Rama principal:** `main` (sincronizada con GitHub / Vercel y Supabase `Orion Planprogresivo`)
> **Política FinOps:** `[NEON]` / `[CARBON]` (Director), `[HYDROGEN]` (UI rápida), `[QWEN-CODE]` / `[QWEN-TEXT]` (tareas mecánicas `$0`). **Argon bloqueado.**

## Estado de Fases Completadas
- [x] **Gate 0**: Contraste Manada 102/102 E2E, 52/52 Flujos, Graphify, `docs/A1-cimientos.md` y merge a `main`.
- [x] **A1.1**: `supabase_a1_cimientos.sql` aplicado en Supabase (23 tablas RLS) + 6 tests RLS en `tests/sql/run.mjs`.
- [x] **A1.2**: Edades sin solapes (`unitTemplates.ts`), cuarentena `403` (`outbox.ts`), `sex` y tipo de cuenta en `RegisterScreen.tsx`.
- [x] **A1.3**: `familyService.ts` + `RepresentanteDashboardScreen.tsx` + ruta `/representante`.
- [x] **A2.1 & A2.2**: `transferService.ts` + `MisCaminosScreen.tsx` (`/mis-caminos` y `DrawerNavigator`) + `UnitTransferModal.tsx`.
- [x] **A3 Base (Seisenas + Motor Multi-Rama)**: `supabase_a3_manada_seisenas.sql` aplicado en Supabase + `seisenaService.ts` + `SeisenasModal.tsx` (en `JefeGrupoScreen` y `ScouterDashboardScreen`) + migración de los 9 archivos de `stagesData` a `unitTemplates.ts` (`stagesFor`, `allUniqueStages`, `findStageTemplate`, `stagesForStageId`).

## Tareas Atómicas Ejecutadas (Ciclo A1 + A2 + Base A3)

| ID | Etiqueta | Archivos Exactos | Alcance (In-Scope) | Verificación | Estado |
|---|---|---|---|---|---|
| **A1-04** | `[HYDROGEN]` | `src/screens/MisCaminosScreen.tsx`, `src/navigation/DrawerNavigator.tsx` | Botón volver en `MisCaminosScreen` + enlace «Mis Caminos» en el Drawer. | `tsc` + QA `/mis-caminos` | ✅ Completado |
| **A1-05** | `[HYDROGEN]` | `src/screens/RegisterScreen.tsx` | Selector «Joven Scout / Representante» y `Sexo` con `aria-checked` en web. | `tsc` + QA `/registro` | ✅ Completado |
| **A2-02** | `[NEON]` | `src/components/UnitTransferModal.tsx`, `scripts/graphify.js` | Modal reutilizable de Paso de Unidad conectado en Jefatura y Scouter. | `tsc` + `npm run graphify` | ✅ Completado |
| **A3-01** | `[CARBON]` | `src/data/unitTemplates.ts` + 9 archivos (`src/lib/` y `src/screens/`) | Desacople total de `progressionTemplate.ts` hacia motor dinámico multi-rama. | `tsc` + `test:e2e` + `test:flujos` | ✅ Completado |
| **QA-01** | `[CARBON]` | Todo el repo | `tsc --noEmit`, `test:unit`, `test:sql`, `graphify`, `test:e2e` (102) y `test:flujos` (52). | 100% PASS | ✅ Completado |

## Próximas Fases (Backlog — Dependen de Material Oficial ASV)
- **A3 · Manada (Contenido)**: Cargar etapas oficiales de Manada en `unitTemplates.ts`, asignar lobatos/seisenero desde UI y evidencias PDF por seisena.
- **A4 · Tropa**: Cargar etapas oficiales, patrullas con cargos/migración y formulario de cesión de cuenta al joven.
- **A5 · Caminantes** & **A6 · Clan completo**: Etapas oficiales de Caminantes, cargos del Clan y Comunidad Activa en Excel/renovación.
- **Parte B (Sistema Scout Completo ASV · Tesis)**: Noticias/comunicados por nivel, eventos con inscripción/cupos, cursos/Insignia de Madera y Red de Jóvenes.

## Hallazgos y Detalles Detectados en QA (12 / 12 Cerrados)

| ID | Severidad | Pantalla / Módulo | Hallazgo exacto | Estado |
|---|---|---|---|---|
| **QA-H01** | 🟡 Medio (Multi-grupo) | `QuarterlyPlanScreen.tsx` | Subtítulo dinámico con `user.group_name` en vez de `GRUPO SCOUT ORIÓN #84` fijo. | ✅ Corregido |
| **QA-H02** | 🟢 Menor (Contraste Manada) | `ProgramaScoutScreen.tsx` | Botón `+ Nuevo Programa` con `theme.onPrimary` sobre amarillo de Manada. | ✅ Corregido |
| **QA-H03** | 🟢 Menor (Contraste Manada) | `QuarterlyPlanScreen.tsx` | Chip activo `Edición` con `colors.onPrimary` sobre amarillo. | ✅ Corregido |
| **QA-H04** | 🟢 Menor (React DOM) | `PlanProgresivoScreen.tsx` | Separado `<TouchableOpacity>` del header cuando hay botones `Ver celebración` / `Descargar video` (0 `<button>` anidados). | ✅ Corregido |
| **QA-H05** | 🟢 Menor (Accesibilidad) | `RegisterScreen.tsx` | Agregado `aria-checked` explícito en los radios web de `Sexo` y `Tipo de cuenta`. | ✅ Corregido |
| **QA-H06** | 🟡 Medio (Seguridad Supabase) | Supabase (`Orion Planprogresivo`) | `search_path = public` aplicado con `supabase_a1_cimientos.sql` + 23 tablas RLS activas (*Leaked Password Protection* no aplica en plan Free). | ✅ Aplicado en BD |
| **QA-H07** | 🟢 Menor (Contraste Manada) | `HelpFloatingFAB.tsx` | Icono flotante `?` con `colors.onPrimary` sobre amarillo de Manada. | ✅ Corregido |
| **QA-H08** | 🟢 Menor (Contraste Manada) | `CertificateUploadScreen.tsx` | Icono `<UploadCloud>` con `colors.onPrimary` en `Agregar Acreditación`. | ✅ Corregido |
| **QA-H09** | 🟢 Menor (UI Duplicada) | `CalendarScreen.tsx` | Eliminado botón circular de Luna duplicado en el subheader. | ✅ Corregido |
| **QA-H10** | 🟢 Menor (Copy / Icono) | `ProfileScreen.tsx` | Eliminado prefijo `"Grupo "` forzado que duplicaba nombres como `"QA Pruebas"`. | ✅ Corregido |
| **QA-H11** | 🟠 Bug Funcional | `ComisionadoDashboardScreen.tsx` | Etiqueta correcta de `Comisionado Distrital` / `Regional` / `Dirección Nacional` / `Representante` en lista expandida. | ✅ Corregido |
| **QA-H12** | 🟠 Bug Funcional | `ComisionadoDashboardScreen.tsx` | Conteo exacto de dirigentes (incluyendo comisionados/nacional) y pluralización singular/plural. | ✅ Corregido |
