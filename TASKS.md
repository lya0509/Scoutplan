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
