-- MatPlan — Supabase database schema
-- Kjør hele filen i Supabase SQL Editor (én gang per prosjekt).
-- Krever: Supabase-prosjekt med e-postleverandør aktivert under Authentication.

-- -----------------------------------------------------------------------------
-- Extensions
-- -----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- -----------------------------------------------------------------------------
-- Tables
-- -----------------------------------------------------------------------------
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT '',
  email TEXT,
  avatar_emoji TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.households (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  invite_code TEXT NOT NULL UNIQUE,
  created_by UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT households_invite_code_len CHECK (char_length(invite_code) = 6)
);

CREATE TABLE public.household_members (
  household_id UUID NOT NULL REFERENCES public.households (id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (household_id, user_id)
);

CREATE TABLE public.recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  household_id UUID REFERENCES public.households (id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  meal_type TEXT NOT NULL CHECK (meal_type IN ('middag', 'frokost', 'snacks', 'kveldsmat')),
  emoji TEXT NOT NULL DEFAULT '🍽',
  prep_time_minutes INTEGER NOT NULL DEFAULT 0,
  portions INTEGER NOT NULL DEFAULT 4,
  description TEXT,
  ingredients JSONB NOT NULL DEFAULT '[]'::jsonb,
  steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_public BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.week_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES public.households (id) ON DELETE CASCADE,
  date DATE NOT NULL,
  meal_slot TEXT NOT NULL CHECK (meal_slot IN ('frokost', 'lunsj', 'middag', 'kveldsmat')),
  recipe_id UUID NOT NULL REFERENCES public.recipes (id) ON DELETE CASCADE,
  created_by UUID NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (household_id, date, meal_slot)
);

-- -----------------------------------------------------------------------------
-- Indexes
-- -----------------------------------------------------------------------------
CREATE INDEX idx_recipes_user_meal ON public.recipes (user_id, meal_type);
CREATE INDEX idx_recipes_name_trgm ON public.recipes USING gin (name gin_trgm_ops);
CREATE INDEX idx_household_members_user ON public.household_members (user_id);
CREATE INDEX idx_week_plans_household_date ON public.week_plans (household_id, date);

-- -----------------------------------------------------------------------------
-- Triggers: profiles from new auth user
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'display_name', split_part(NEW.email, '@', 1)),
    NEW.email
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- -----------------------------------------------------------------------------
-- Trigger: recipes.updated_at
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS recipes_set_updated_at ON public.recipes;
CREATE TRIGGER recipes_set_updated_at
  BEFORE UPDATE ON public.recipes
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Helpers: invite code + household bootstrap (unblocks RLS for første medlem)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.generate_invite_code()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  chars CONSTANT TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..6 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  END LOOP;
  RETURN result;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_household_with_owner(p_name TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_household_id UUID;
  v_code TEXT;
  v_user UUID := auth.uid();
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  IF p_name IS NULL OR length(trim(p_name)) < 1 THEN
    RAISE EXCEPTION 'Household name required';
  END IF;

  FOR i IN 1..10 LOOP
    v_code := public.generate_invite_code();
    BEGIN
      INSERT INTO public.households (name, invite_code, created_by)
      VALUES (trim(p_name), v_code, v_user)
      RETURNING id INTO v_household_id;
    EXCEPTION WHEN unique_violation THEN
      v_household_id := NULL;
    END;
    EXIT WHEN v_household_id IS NOT NULL;
  END LOOP;

  IF v_household_id IS NULL THEN
    RAISE EXCEPTION 'Could not allocate invite code';
  END IF;

  INSERT INTO public.household_members (household_id, user_id, role)
  VALUES (v_household_id, v_user, 'owner');

  RETURN v_household_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.join_household_by_code(p_invite_code TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_household_id UUID;
  v_user UUID := auth.uid();
  v_code TEXT := upper(trim(p_invite_code));
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  IF v_code IS NULL OR char_length(v_code) <> 6 THEN
    RAISE EXCEPTION 'Invalid invite code';
  END IF;

  SELECT id INTO v_household_id
  FROM public.households
  WHERE invite_code = v_code;

  IF v_household_id IS NULL THEN
    RAISE EXCEPTION 'Household not found';
  END IF;

  INSERT INTO public.household_members (household_id, user_id, role)
  VALUES (v_household_id, v_user, 'member')
  ON CONFLICT (household_id, user_id) DO NOTHING;

  RETURN v_household_id;
END;
$$;

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.households ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.household_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.week_plans ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "profiles_select_own"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- households — medlemmer ser og kan oppdatere; opprettelse via insert når created_by = uid
CREATE POLICY "households_select_member"
  ON public.households FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.household_members hm
      WHERE hm.household_id = households.id AND hm.user_id = auth.uid()
    )
  );

CREATE POLICY "households_insert_creator"
  ON public.households FOR INSERT
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "households_update_member"
  ON public.households FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.household_members hm
      WHERE hm.household_id = households.id AND hm.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.household_members hm
      WHERE hm.household_id = households.id AND hm.user_id = auth.uid()
    )
  );

CREATE POLICY "households_delete_owner"
  ON public.households FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.household_members hm
      WHERE hm.household_id = households.id
        AND hm.user_id = auth.uid()
        AND hm.role = 'owner'
    )
  );

-- household_members — alle rader i egne husstander (for medlemsliste); ikke «kun egen rad»
CREATE POLICY "household_members_select_same_household"
  ON public.household_members FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.household_members hm
      WHERE hm.household_id = household_members.household_id AND hm.user_id = auth.uid()
    )
  );

CREATE POLICY "household_members_insert_creator_or_self_join"
  ON public.household_members FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND (
      EXISTS (
        SELECT 1 FROM public.households h
        WHERE h.id = household_id AND h.created_by = auth.uid()
      )
    )
  );

CREATE POLICY "household_members_delete_self_or_owner"
  ON public.household_members FOR DELETE
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.household_members hm
      WHERE hm.household_id = household_members.household_id
        AND hm.user_id = auth.uid()
        AND hm.role = 'owner'
    )
  );

-- recipes
CREATE POLICY "recipes_select_visible"
  ON public.recipes FOR SELECT
  USING (
    user_id = auth.uid()
    OR is_public = true
    OR (
      household_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.household_members hm
        WHERE hm.household_id = recipes.household_id AND hm.user_id = auth.uid()
      )
    )
  );

CREATE POLICY "recipes_insert_own"
  ON public.recipes FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND (
      household_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.household_members hm
        WHERE hm.household_id = recipes.household_id AND hm.user_id = auth.uid()
      )
    )
  );

CREATE POLICY "recipes_update_owner_or_household"
  ON public.recipes FOR UPDATE
  USING (
    user_id = auth.uid()
    OR (
      household_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.household_members hm
        WHERE hm.household_id = recipes.household_id AND hm.user_id = auth.uid()
      )
    )
  )
  WITH CHECK (
    user_id = auth.uid()
    OR (
      household_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.household_members hm
        WHERE hm.household_id = recipes.household_id AND hm.user_id = auth.uid()
      )
    )
  );

CREATE POLICY "recipes_delete_owner"
  ON public.recipes FOR DELETE
  USING (user_id = auth.uid());

-- week_plans
CREATE POLICY "week_plans_select_member"
  ON public.week_plans FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.household_members hm
      WHERE hm.household_id = week_plans.household_id AND hm.user_id = auth.uid()
    )
  );

CREATE POLICY "week_plans_insert_member"
  ON public.week_plans FOR INSERT
  WITH CHECK (
    auth.uid() = created_by
    AND EXISTS (
      SELECT 1 FROM public.household_members hm
      WHERE hm.household_id = week_plans.household_id AND hm.user_id = auth.uid()
    )
  );

CREATE POLICY "week_plans_update_member"
  ON public.week_plans FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.household_members hm
      WHERE hm.household_id = week_plans.household_id AND hm.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.household_members hm
      WHERE hm.household_id = week_plans.household_id AND hm.user_id = auth.uid()
    )
  );

CREATE POLICY "week_plans_delete_member"
  ON public.week_plans FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.household_members hm
      WHERE hm.household_id = week_plans.household_id AND hm.user_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- Grants (Supabase: authenticated + anon for lesbare ting via RLS)
-- -----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_household_with_owner(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.join_household_by_code(TEXT) TO authenticated;
