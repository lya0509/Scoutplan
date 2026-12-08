-- ==============================================================================
-- FASE A1 · CIMIENTOS (docs/A1-cimientos.md)
-- Desacople de identidad (profile_id != auth_user_id), vínculo familiar,
-- trayectorias multi-rol, tabla de pases de unidad, permisos RLS por unidad
-- y endurecimiento de Advisors de seguridad.
-- Script 100% idempotente.
-- ==============================================================================

-- 1. DESACOPLE DE IDENTIDAD Y SEXO EN PROFILES
-- ==============================================================================
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS sex TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_sex_check'
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_sex_check CHECK (sex IS NULL OR sex IN ('M', 'F'));
  END IF;
END $$;

-- Retrocompatibilidad: enlazar perfiles existentes con su auth.users(id)
UPDATE public.profiles p
SET auth_user_id = p.id
WHERE p.auth_user_id IS NULL
  AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.id);

-- Permitir el rol 'representante' además de los roles existentes
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check
  CHECK (role IN (
    'scout', 'representante', 'scouter', 'jefe_grupo',
    'comisionado_distrital', 'comisionado_regional', 'nacional', 'admin'
  ));

-- 2. VÍNCULO FAMILIAR (REPRESENTANTE <-> HIJOS)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.family_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guardian_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  child_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  relationship TEXT NOT NULL DEFAULT 'tutor' CHECK (relationship IN ('madre', 'padre', 'tutor')),
  active BOOLEAN NOT NULL DEFAULT true,
  ceded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT family_links_no_self CHECK (guardian_profile_id <> child_profile_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_family_links_active_pair
  ON public.family_links (guardian_profile_id, child_profile_id)
  WHERE active = true;

CREATE INDEX IF NOT EXISTS idx_family_links_guardian ON public.family_links (guardian_profile_id);
CREATE INDEX IF NOT EXISTS idx_family_links_child ON public.family_links (child_profile_id);

ALTER TABLE public.family_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "family_links_ver" ON public.family_links;
CREATE POLICY "family_links_ver" ON public.family_links
  FOR SELECT TO authenticated
  USING (
    guardian_profile_id = auth.uid()
    OR child_profile_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles me
      WHERE COALESCE(me.auth_user_id, me.id) = auth.uid()
        AND me.role IN ('jefe_grupo', 'comisionado_distrital', 'comisionado_regional', 'nacional', 'admin')
    )
  );

DROP POLICY IF EXISTS "family_links_gestionar" ON public.family_links;
CREATE POLICY "family_links_gestionar" ON public.family_links
  FOR ALL TO authenticated
  USING (
    guardian_profile_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles me
      WHERE COALESCE(me.auth_user_id, me.id) = auth.uid()
        AND me.role IN ('jefe_grupo', 'admin')
    )
  )
  WITH CHECK (
    guardian_profile_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles me
      WHERE COALESCE(me.auth_user_id, me.id) = auth.uid()
        AND me.role IN ('jefe_grupo', 'admin')
    )
  );

-- 3. TRAYECTORIAS Y MULTI-ROL (FUENTE ÚNICA DE VERDAD PARA «MIS CAMINOS»)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.member_trajectories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  group_name TEXT NOT NULL,
  unit TEXT CHECK (unit IS NULL OR unit IN ('manada', 'tropa', 'caminantes', 'comunidad', 'clan', 'grupo', 'jefatura', 'comunidad_activa')),
  role TEXT NOT NULL CHECK (role IN (
    'scout', 'representante', 'scouter', 'jefe_grupo',
    'comisionado_distrital', 'comisionado_regional', 'nacional', 'admin'
  )),
  status TEXT NOT NULL DEFAULT 'activo' CHECK (status IN ('activo', 'en_pausa', 'retirado', 'comunidad_activa', 'anulado')),
  started_at DATE NOT NULL DEFAULT CURRENT_DATE,
  ended_at DATE,
  reason TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_trajectories_profile_active
  ON public.member_trajectories (profile_id)
  WHERE ended_at IS NULL AND status = 'activo';

CREATE INDEX IF NOT EXISTS idx_trajectories_group_unit
  ON public.member_trajectories (group_name, unit);

-- Backfill inicial idempotente para perfiles que aún no tienen trayectoria
INSERT INTO public.member_trajectories (profile_id, group_name, unit, role, status, started_at)
SELECT
  p.id,
  COALESCE(p.group_name, 'Grupo Scout Orión #84'),
  CASE
    WHEN lower(coalesce(p.unit, '')) IN ('manada','tropa','caminantes','comunidad','clan','grupo','jefatura','comunidad_activa')
      THEN lower(p.unit)
    ELSE NULL
  END,
  p.role,
  'activo',
  CURRENT_DATE
FROM public.profiles p
WHERE NOT EXISTS (
  SELECT 1 FROM public.member_trajectories t WHERE t.profile_id = p.id
);

ALTER TABLE public.member_trajectories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "trajectories_ver" ON public.member_trajectories;
CREATE POLICY "trajectories_ver" ON public.member_trajectories
  FOR SELECT TO authenticated
  USING (
    profile_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.family_links fl
      WHERE fl.guardian_profile_id = auth.uid()
        AND fl.child_profile_id = member_trajectories.profile_id
        AND fl.active = true
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles me
      WHERE COALESCE(me.auth_user_id, me.id) = auth.uid()
        AND me.role IN ('scouter', 'jefe_grupo', 'comisionado_distrital', 'comisionado_regional', 'nacional', 'admin')
        AND (me.role = 'admin' OR me.group_name = member_trajectories.group_name)
    )
  );

DROP POLICY IF EXISTS "trajectories_gestionar" ON public.member_trajectories;
CREATE POLICY "trajectories_gestionar" ON public.member_trajectories
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles me
      WHERE COALESCE(me.auth_user_id, me.id) = auth.uid()
        AND me.role IN ('jefe_grupo', 'comisionado_distrital', 'comisionado_regional', 'nacional', 'admin')
        AND (me.role = 'admin' OR me.group_name = member_trajectories.group_name)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles me
      WHERE COALESCE(me.auth_user_id, me.id) = auth.uid()
        AND me.role IN ('jefe_grupo', 'comisionado_distrital', 'comisionado_regional', 'nacional', 'admin')
        AND (me.role = 'admin' OR me.group_name = member_trajectories.group_name)
    )
  );

-- 4. MÁQUINA DE ESTADOS DEL PASO DE UNIDAD (PREPARADA PARA A2)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.unit_transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  group_name TEXT NOT NULL,
  from_unit TEXT NOT NULL,
  to_unit TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'propuesto' CHECK (status IN ('propuesto', 'aceptado', 'cancelado', 'anulado')),
  ceremony_date DATE,
  proposed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  accepted_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_unit_transfers_profile ON public.unit_transfers (profile_id);
CREATE INDEX IF NOT EXISTS idx_unit_transfers_group_status ON public.unit_transfers (group_name, status);

ALTER TABLE public.unit_transfers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "unit_transfers_ver" ON public.unit_transfers;
CREATE POLICY "unit_transfers_ver" ON public.unit_transfers
  FOR SELECT TO authenticated
  USING (
    profile_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles me
      WHERE COALESCE(me.auth_user_id, me.id) = auth.uid()
        AND me.role IN ('scouter', 'jefe_grupo', 'comisionado_distrital', 'comisionado_regional', 'nacional', 'admin')
        AND (me.role = 'admin' OR me.group_name = unit_transfers.group_name)
    )
  );

DROP POLICY IF EXISTS "unit_transfers_gestionar" ON public.unit_transfers;
CREATE POLICY "unit_transfers_gestionar" ON public.unit_transfers
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles me
      WHERE COALESCE(me.auth_user_id, me.id) = auth.uid()
        AND me.role IN ('scouter', 'jefe_grupo', 'admin')
        AND (me.role = 'admin' OR me.group_name = unit_transfers.group_name)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles me
      WHERE COALESCE(me.auth_user_id, me.id) = auth.uid()
        AND me.role IN ('scouter', 'jefe_grupo', 'admin')
        AND (me.role = 'admin' OR me.group_name = unit_transfers.group_name)
    )
  );

-- 5. FUNCIÓN HELPER: PERMISOS ESTRICTOS POR UNIDAD (SCOUTER SOLO SU UNIDAD)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.puede_gestionar_unidad(p_scout_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles me
    JOIN public.profiles target ON target.id = p_scout_id
    WHERE COALESCE(me.auth_user_id, me.id) = auth.uid()
      AND (
        me.role = 'admin'
        OR (
          me.role IN ('jefe_grupo', 'comisionado_distrital', 'comisionado_regional', 'nacional')
          AND me.group_name = target.group_name
        )
        OR (
          me.role = 'scouter'
          AND me.group_name = target.group_name
          AND (
            lower(coalesce(me.unit, '')) = lower(coalesce(target.unit, ''))
            OR EXISTS (
              SELECT 1 FROM public.member_trajectories mt
              WHERE mt.profile_id = me.id
                AND mt.role = 'scouter'
                AND mt.status = 'activo'
                AND mt.ended_at IS NULL
                AND lower(coalesce(mt.unit, '')) = lower(coalesce(target.unit, ''))
            )
          )
        )
      )
  );
$$;

REVOKE ALL ON FUNCTION public.puede_gestionar_unidad(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.puede_gestionar_unidad(UUID) FROM anon;
GRANT EXECUTE ON FUNCTION public.puede_gestionar_unidad(UUID) TO authenticated;

-- 6. ENDURECIMIENTO DE ADVISORS DE SUPABASE (search_path fijo)
-- ==============================================================================
DO $$
DECLARE
  fn RECORD;
BEGIN
  FOR fn IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname IN ('rol_nombre', 'update_updated_at_column', 'nombre_etapa')
  LOOP
    EXECUTE format('ALTER FUNCTION %s SET search_path = public', fn.sig);
  END LOOP;
END $$;
