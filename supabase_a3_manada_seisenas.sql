-- ==============================================================================
-- FASE A3 · MANADA — SEISENAS (docs/HOJA_DE_RUTA.md §3.6)
-- Colores libres, tope 6 con interruptor de cupo extra (allow_overflow),
-- tipo (ninos / ninas / mixta) y seisenero/a elegido por la Scouter de Manada.
-- Script 100% idempotente.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.manada_seisenas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_name TEXT NOT NULL,
  name TEXT NOT NULL,
  color_hex TEXT NOT NULL DEFAULT '#ffb300',
  kind TEXT NOT NULL DEFAULT 'mixta' CHECK (kind IN ('ninos', 'ninas', 'mixta')),
  max_members INT NOT NULL DEFAULT 6 CHECK (max_members >= 1 AND max_members <= 20),
  allow_overflow BOOLEAN NOT NULL DEFAULT false,
  seisenero_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.manada_seisena_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seisena_id UUID NOT NULL REFERENCES public.manada_seisenas(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at DATE NOT NULL DEFAULT CURRENT_DATE,
  left_at DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_seisena_member_active
  ON public.manada_seisena_members (profile_id)
  WHERE left_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_seisenas_group ON public.manada_seisenas (group_name);
CREATE INDEX IF NOT EXISTS idx_seisena_members_seisena ON public.manada_seisena_members (seisena_id);

ALTER TABLE public.manada_seisenas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manada_seisena_members ENABLE ROW LEVEL SECURITY;

-- Lectura: cualquier miembro autenticado del mismo grupo (un joven ve toda su unidad)
DROP POLICY IF EXISTS "seisenas_ver" ON public.manada_seisenas;
CREATE POLICY "seisenas_ver" ON public.manada_seisenas
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles me
      WHERE COALESCE(me.auth_user_id, me.id) = auth.uid()
        AND (me.role = 'admin' OR me.group_name = manada_seisenas.group_name)
    )
  );

-- Escritura: solo Scouters de Manada, Jefatura de Grupo o Admin
DROP POLICY IF EXISTS "seisenas_gestionar" ON public.manada_seisenas;
CREATE POLICY "seisenas_gestionar" ON public.manada_seisenas
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles me
      WHERE COALESCE(me.auth_user_id, me.id) = auth.uid()
        AND (
          me.role = 'admin'
          OR (me.role = 'jefe_grupo' AND me.group_name = manada_seisenas.group_name)
          OR (me.role = 'scouter' AND lower(coalesce(me.unit, '')) = 'manada' AND me.group_name = manada_seisenas.group_name)
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles me
      WHERE COALESCE(me.auth_user_id, me.id) = auth.uid()
        AND (
          me.role = 'admin'
          OR (me.role = 'jefe_grupo' AND me.group_name = manada_seisenas.group_name)
          OR (me.role = 'scouter' AND lower(coalesce(me.unit, '')) = 'manada' AND me.group_name = manada_seisenas.group_name)
        )
    )
  );

DROP POLICY IF EXISTS "seisena_members_ver" ON public.manada_seisena_members;
CREATE POLICY "seisena_members_ver" ON public.manada_seisena_members
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.manada_seisenas s
      JOIN public.profiles me ON COALESCE(me.auth_user_id, me.id) = auth.uid()
      WHERE s.id = manada_seisena_members.seisena_id
        AND (me.role = 'admin' OR me.group_name = s.group_name)
    )
  );

DROP POLICY IF EXISTS "seisena_members_gestionar" ON public.manada_seisena_members;
CREATE POLICY "seisena_members_gestionar" ON public.manada_seisena_members
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.manada_seisenas s
      JOIN public.profiles me ON COALESCE(me.auth_user_id, me.id) = auth.uid()
      WHERE s.id = manada_seisena_members.seisena_id
        AND (
          me.role = 'admin'
          OR (me.role = 'jefe_grupo' AND me.group_name = s.group_name)
          OR (me.role = 'scouter' AND lower(coalesce(me.unit, '')) = 'manada' AND me.group_name = s.group_name)
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.manada_seisenas s
      JOIN public.profiles me ON COALESCE(me.auth_user_id, me.id) = auth.uid()
      WHERE s.id = manada_seisena_members.seisena_id
        AND (
          me.role = 'admin'
          OR (me.role = 'jefe_grupo' AND me.group_name = s.group_name)
          OR (me.role = 'scouter' AND lower(coalesce(me.unit, '')) = 'manada' AND me.group_name = s.group_name)
        )
    )
  );
