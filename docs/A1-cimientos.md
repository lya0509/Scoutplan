# Fase A1 · Cimientos — Diseño Técnico y de Sistemas (`docs/A1-cimientos.md`)

> **Objetivo:** Construir los cimientos de identidad, familia, trayectoria, edades y permisos por unidad antes de abrir Manada (A3), Tropa (A4), Caminantes (A5) y Clan completo (A6).
> **Principio rector:** Ninguna fase posterior debe obligar a rehacer claves primarias ni políticas RLS.
> **Estado:** Borrador para aprobación de J Laya (0 código modificado aún).

---

## 1. Desacople de Identidad (`profile_id` ≠ `auth_user_id`)

### Problema actual
Hoy `profiles.id` referencia 1:1 a `auth.users(id)`. Esto impide:
1. Crear hijos en **Manada** (7–10 años) o **Tropa** sin correo propio.
2. Transferir el perfil de un joven en **Tropa (A4)** cuando el representante autoriza la cesión de cuenta.

### Solución en A1
- Mantener `profiles.id` (`UUID PRIMARY KEY DEFAULT gen_random_uuid()`) como identificador permanente de la persona en todas las tablas (`stage_progress`, `requirement_progress`, `certificates`, `quarterly_plans`, `audit_log`).
- Agregar columna **`auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL`**:
  - Para cuentas existentes: `UPDATE public.profiles SET auth_user_id = id;` (migración 100% retrocompatible).
  - Para menores sin correo propio: `auth_user_id IS NULL`.
  - Al ceder la cuenta en Tropa (A4): se crea el usuario en `auth.users`, se asigna `profiles.auth_user_id = new_auth_user.id` y se cierra el vínculo de vista del representante — **cero migración de FK**.
- Agregar columna **`sex TEXT CHECK (sex IN ('M', 'F'))`** (requerida para seisenas y patrullas).

---

## 2. Cuenta de Representante y Vínculo Familiar (`family_links`)

### Regla de negocio (✅ `HOJA_DE_RUTA.md`)
- Un representante tiene **una sola cuenta** y puede ver y gestionar varios hijos.
- Los hijos de Manada los agrega el representante desde su cuenta («Agregar hijo»).
- Tras la cesión de cuenta en Tropa, el representante deja de ver a ese hijo.

### Nueva tabla `public.family_links`
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | `UUID PK` | Identificador del vínculo |
| `guardian_profile_id` | `UUID FK → profiles(id)` | Perfil del representante (tiene `auth_user_id`) |
| `child_profile_id` | `UUID FK → profiles(id)` | Perfil del joven/niño |
| `relationship` | `TEXT` | `'madre'`, `'padre'`, `'tutor'` |
| `active` | `BOOLEAN DEFAULT true` | `false` tras cesión de cuenta en Tropa |
| `ceded_at` | `TIMESTAMPTZ` | Fecha de cesión de la cuenta al joven |
| `created_at` | `TIMESTAMPTZ` | Auditoría |

- **Índice único parcial:** `UNIQUE (guardian_profile_id, child_profile_id) WHERE active = true`.

---

## 3. Trayectoria y Multi-Rol (`member_trajectories`)

### Problema actual
Un adulto puede ser **Scouter de Manada** y a la vez **Representante de su hijo en Tropa**, o pasar de Rover a Scouter o Comunidad Activa. Un solo `role` + `unit` en `profiles` no modela eso ni guarda historial con fechas.

### Nueva tabla `public.member_trajectories`
| Columna | Tipo | Descripción |
|---|---|---|
| `id` | `UUID PK` | Registro de trayectoria |
| `profile_id` | `UUID FK → profiles(id)` | Persona |
| `group_name` | `TEXT NOT NULL` | Grupo Scout |
| `unit` | `TEXT` | `'manada'`, `'tropa'`, `'caminantes'`, `'clan'`, `'grupo'`, `'comunidad_activa'` |
| `role` | `TEXT NOT NULL` | `'scout'`, `'representante'`, `'scouter'`, `'jefe_grupo'`, `'comisionado_distrital'`, `'comisionado_regional'`, `'nacional'`, `'admin'` |
| `status` | `TEXT NOT NULL` | `'activo'`, `'en_pausa'`, `'retirado'`, `'comunidad_activa'`, `'anulado'` |
| `started_at` | `DATE NOT NULL` | Fecha de inicio (ceremonia/asignación) |
| `ended_at` | `DATE` | `NULL` mientras esté vigente |
| `reason` | `TEXT` | Motivo de pase, retiro, pausa o anulación |
| `created_by` | `UUID FK → profiles(id)` | Quién registró el movimiento |

- **Fuente única de verdad:**
  - Las asignaciones activas (`ended_at IS NULL AND status = 'activo'`) determinan qué unidades/roles tiene el usuario.
  - Los registros cerrados alimentan directamente **«Mis caminos»** en A2.
  - `profiles.role` y `profiles.unit` se mantienen sincronizados como caché del rol principal para no romper pantallas existentes durante la transición.

---

## 4. Tabla de Edades Oficiales sin Solapes (`src/data/unitTemplates.ts`)

| Unidad | Rango de edad | Alerta de pase a Jefatura |
|---|---|---|
| `manada` | **7 a 10** años | Al cumplir **11** → Tropa |
| `tropa` | **11 a 15** años | Al cumplir **16** → Caminantes |
| `caminantes` | **16 a 17** años | Al cumplir **18** → Clan |
| `clan` | **18 a 20** años | Al cumplir **21** → Rover Ciudadano / Partida |

- La edad **nunca** cambia la unidad automáticamente: solo genera una alerta para Jefatura.

---

## 5. Máquina de Estados del Paso de Unidad (Preparada en A1, UI en A2)

```mermaid
stateDiagram-v2
  [*] --> Propuesto: Jefatura propone pase
  Propuesto --> Cancelado: Jefatura cancela antes de aceptar
  Propuesto --> Aceptado: Scouter de destino acepta
  Aceptado --> Anulado: Jefatura devuelve pase equivocado
```

- **Regla de integridad al `Aceptado`:**
  - Etapas en estado `En Progreso` o `En Revision` de la unidad anterior quedan congeladas en modo solo lectura (histórico de «Mis caminos»).
  - Certificados y bitácoras previas se conservan intactas.
  - Se notifica automáticamente a: joven, representante (si aplica), scouters de origen y scouters de destino.
  - Si se marca `Anulado`, queda visible en el registro de Jefatura pero oculto en «Mis caminos» del joven.

---

## 6. Permisos RLS por Unidad y Privacidad de Menores

1. **Nueva función helper `public.puede_gestionar_unidad(p_scout_id uuid)`**:
   - `jefe_grupo` / `comisionado_*` / `admin`: acceso a todo su grupo/territorio.
   - `scouter`: **solo** jóvenes cuya trayectoria activa coincida con alguna unidad asignada activamente al Scouter en `member_trajectories`.
   - `representante`: lectura y subida de evidencias **solo** para sus `child_profile_id` con `family_links.active = true`.
2. **Privacidad de Ficha Médica (`medical_data`)**:
   - Acceso estrictamente limitado al propio joven (si tiene cuenta), su representante activo, los Scouters activos de **su misma unidad** y la Jefatura de Grupo.
3. **Endurecimiento de Advisors de Supabase (T-02)**:
   - Fijar `SET search_path = public` en `rol_nombre`, `update_updated_at_column` y `nombre_etapa`.
   - Revocar `EXECUTE` a `anon` y `authenticated` en funciones trigger `SECURITY DEFINER` que no deben ser invocables por RPC.

---

## 7. Resiliencia del Outbox Offline (`@scout_outbox_v1`)

- Si un Scouter pierde acceso a una unidad (cambio de scouter) mientras tiene mutaciones en cola offline:
  - Ante error `403` / `42501` (`row-level security policy`), el outbox **mueve esa operación a cuarentena** (mostrando aviso claro al usuario) en lugar de reintentar infinitamente o bloquear el resto de la cola FIFO.

---

## 8. Entorno de Pruebas (Preview DB) y Plan de Implementación de A1

1. Crear proyecto Supabase de pruebas (`Orion Planprogresivo Preview`) conectado a las vistas previas de Vercel.
2. Abrir rama `fase-a1-cimientos` desde `main` (una vez cerrado Gate 0).
3. Implementar en paralelo con `/orquesta-agentes`:
   - `backend-guardian`: SQL de A1 + tests en `tests/sql/` + manejo `403` en outbox.
   - `frontend-figma`: campo sexo en `RegisterScreen`, vista «Agregar hijo» para representantes y edades sin solapes en `unitTemplates.ts`.
   - `qa-playwright` + `security-reviewer`: verificación completa antes de merge.
