-- ============================================================================
-- Ooru Utsava — Supabase Postgres Schema, RLS Policies & Triggers
-- Idempotent: safe to run on initial setup or re-run to update policies/triggers
-- ============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Non-exposed schema for RLS helper functions
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon, authenticated;

-- Ensure Data API roles can access public schema
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- ============================================================================
-- 1. TABLES
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.wards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  number INTEGER NOT NULL UNIQUE CHECK (number BETWEEN 1 AND 35),
  name TEXT NOT NULL,
  area TEXT DEFAULT '',
  event_count INTEGER NOT NULL DEFAULT 0 CHECK (event_count >= 0),
  coordinates DOUBLE PRECISION[] NOT NULL DEFAULT '{76.0996, 13.0073}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  icon TEXT NOT NULL DEFAULT 'category',
  color TEXT NOT NULL DEFAULT '#a23a00',
  description TEXT DEFAULT '',
  event_count INTEGER NOT NULL DEFAULT 0 CHECK (event_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'organizer', 'admin')),
  ward_id UUID REFERENCES public.wards(id) ON DELETE SET NULL,
  avatar TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.authorized_admins (
  email TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.festivals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  district TEXT NOT NULL DEFAULT 'Hassan',
  description TEXT NOT NULL,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  hero_image TEXT NOT NULL DEFAULT '',
  gallery TEXT[] NOT NULL DEFAULT '{}',
  location TEXT NOT NULL DEFAULT 'Hassan City',
  schedule JSONB NOT NULL DEFAULT '[]'::jsonb,
  history TEXT DEFAULT '',
  significance TEXT DEFAULT '',
  facilities TEXT[] NOT NULL DEFAULT '{}',
  related_event_ids UUID[] NOT NULL DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.festivals ADD COLUMN IF NOT EXISTS district TEXT NOT NULL DEFAULT 'Hassan';

CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  district TEXT NOT NULL DEFAULT 'Hassan',
  description TEXT NOT NULL,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  ward_id UUID NOT NULL REFERENCES public.wards(id) ON DELETE RESTRICT,
  organizer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  organizer_name TEXT DEFAULT 'Hassan Community Committee',
  organizer_email TEXT DEFAULT '',
  organizer_phone TEXT DEFAULT '',
  organizer_avatar TEXT DEFAULT '',
  organizer_bio TEXT DEFAULT '',
  date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ,
  time TEXT NOT NULL,
  end_time TEXT DEFAULT '',
  venue TEXT NOT NULL,
  address TEXT DEFAULT '',
  longitude DOUBLE PRECISION NOT NULL DEFAULT 76.0996,
  latitude DOUBLE PRECISION NOT NULL DEFAULT 13.0073,
  poster TEXT NOT NULL DEFAULT '',
  ticket_type TEXT NOT NULL DEFAULT 'free' CHECK (ticket_type IN ('free', 'paid')),
  ticket_price NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (ticket_price >= 0),
  capacity INTEGER NOT NULL DEFAULT 0 CHECK (capacity >= 0),
  rsvp_count INTEGER NOT NULL DEFAULT 0 CHECK (rsvp_count >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reject_reason TEXT DEFAULT '',
  tags TEXT[] NOT NULL DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.events ADD COLUMN IF NOT EXISTS district TEXT NOT NULL DEFAULT 'Hassan';

CREATE TABLE IF NOT EXISTS public.rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'going' CHECK (status IN ('going', 'interested', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, event_id)
);

CREATE TABLE IF NOT EXISTS public.saved_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, event_id)
);

-- ============================================================================
-- 2. INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS events_status_date_idx ON public.events (status, date);
CREATE INDEX IF NOT EXISTS events_district_idx ON public.events (district);
CREATE INDEX IF NOT EXISTS festivals_district_idx ON public.festivals (district, start_date);
CREATE INDEX IF NOT EXISTS events_category_id_idx ON public.events (category_id);
CREATE INDEX IF NOT EXISTS events_ward_id_idx ON public.events (ward_id);
CREATE INDEX IF NOT EXISTS events_organizer_id_idx ON public.events (organizer_id);
CREATE INDEX IF NOT EXISTS events_featured_idx ON public.events (date) WHERE status = 'approved' AND is_featured = true;
CREATE INDEX IF NOT EXISTS events_tags_gin_idx ON public.events USING gin (tags);
CREATE INDEX IF NOT EXISTS rsvps_user_id_idx ON public.rsvps (user_id);
CREATE INDEX IF NOT EXISTS rsvps_event_id_idx ON public.rsvps (event_id);
CREATE INDEX IF NOT EXISTS saved_events_user_id_idx ON public.saved_events (user_id);
CREATE INDEX IF NOT EXISTS saved_events_event_id_idx ON public.saved_events (event_id);
CREATE INDEX IF NOT EXISTS profiles_ward_id_idx ON public.profiles (ward_id);

-- ============================================================================
-- 3. HELPER FUNCTIONS (PRIVATE SCHEMA)
-- ============================================================================

CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = (SELECT auth.uid()) AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION private.is_organizer_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = (SELECT auth.uid()) AND role IN ('organizer', 'admin')
  );
$$;

REVOKE EXECUTE ON FUNCTION private.is_admin() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION private.is_organizer_or_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private.is_organizer_or_admin() TO authenticated;

-- ============================================================================
-- 4. TRIGGERS (TIMESTAMPS, AUTH PROFILE SYNC, COUNTERS, ROLE PROTECTION)
-- ============================================================================

CREATE OR REPLACE FUNCTION private.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_wards_updated_at ON public.wards;
CREATE TRIGGER trg_wards_updated_at BEFORE UPDATE ON public.wards FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_festivals_updated_at ON public.festivals;
CREATE TRIGGER trg_festivals_updated_at BEFORE UPDATE ON public.festivals FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_events_updated_at ON public.events;
CREATE TRIGGER trg_events_updated_at BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

DROP TRIGGER IF EXISTS trg_rsvps_updated_at ON public.rsvps;
CREATE TRIGGER trg_rsvps_updated_at BEFORE UPDATE ON public.rsvps FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- Auto-create profile when a user signs up via Supabase Auth
-- Never allow 'admin' role to be claimed via user_metadata
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  requested_role TEXT;
  safe_role TEXT;
BEGIN
  requested_role := COALESCE(NEW.raw_user_meta_data ->> 'role', 'user');
  IF EXISTS (
    SELECT 1 FROM public.authorized_admins a
    WHERE lower(a.email) = lower(NEW.email)
  ) THEN
    safe_role := 'admin';
  ELSIF requested_role = 'organizer' THEN
    safe_role := 'organizer';
  ELSE
    safe_role := 'user';
  END IF;

  INSERT INTO public.profiles (id, name, email, phone, role, avatar)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''), split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'phone', ''),
    safe_role,
    COALESCE(NEW.raw_user_meta_data ->> 'avatar', '')
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.handle_new_user();

-- Prevent non-admin users from escalating their own role (SECURITY INVOKER so current_user is the caller)
CREATE OR REPLACE FUNCTION private.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF current_user IN ('postgres', 'supabase_admin', 'service_role') OR (SELECT private.is_admin()) THEN
      RETURN NEW;
    END IF;
    RAISE EXCEPTION 'Only administrators can change user roles';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.prevent_role_escalation();

-- Protect moderation & counter fields on events from non-admin modification
CREATE OR REPLACE FUNCTION private.protect_event_moderation_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user IN ('postgres', 'supabase_admin', 'service_role') OR (SELECT private.is_admin()) THEN
    RETURN NEW;
  END IF;

  IF NEW.organizer_id IS DISTINCT FROM OLD.organizer_id THEN
    RAISE EXCEPTION 'Cannot reassign event organizer';
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status
     OR NEW.reject_reason IS DISTINCT FROM OLD.reject_reason
     OR NEW.is_featured IS DISTINCT FROM OLD.is_featured
     OR NEW.rsvp_count IS DISTINCT FROM OLD.rsvp_count THEN
    RAISE EXCEPTION 'Only administrators or system triggers can modify moderation and stat fields';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_event_moderation_fields ON public.events;
CREATE TRIGGER trg_protect_event_moderation_fields
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION private.protect_event_moderation_fields();

-- Prevent reassigning RSVP event_id on update
CREATE OR REPLACE FUNCTION private.protect_rsvp_event_id()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.event_id IS DISTINCT FROM OLD.event_id OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'Cannot reassign RSVP user or event';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_rsvp_event_id ON public.rsvps;
CREATE TRIGGER trg_protect_rsvp_event_id
  BEFORE UPDATE ON public.rsvps
  FOR EACH ROW EXECUTE FUNCTION private.protect_rsvp_event_id();

-- Keep events.rsvp_count in sync when RSVPs are added/changed/removed
CREATE OR REPLACE FUNCTION private.sync_rsvp_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status IN ('going', 'interested') THEN
      UPDATE public.events SET rsvp_count = rsvp_count + 1 WHERE id = NEW.event_id;
    END IF;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.status IN ('going', 'interested') THEN
      UPDATE public.events SET rsvp_count = GREATEST(0, rsvp_count - 1) WHERE id = OLD.event_id;
    END IF;
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.status IN ('going', 'interested') AND NEW.status = 'cancelled' THEN
      UPDATE public.events SET rsvp_count = GREATEST(0, rsvp_count - 1) WHERE id = NEW.event_id;
    ELSIF OLD.status = 'cancelled' AND NEW.status IN ('going', 'interested') THEN
      UPDATE public.events SET rsvp_count = rsvp_count + 1 WHERE id = NEW.event_id;
    END IF;
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_rsvp_count ON public.rsvps;
CREATE TRIGGER trg_sync_rsvp_count
  AFTER INSERT OR UPDATE OR DELETE ON public.rsvps
  FOR EACH ROW EXECUTE FUNCTION private.sync_rsvp_count();

-- Keep categories.event_count and wards.event_count in sync (only update changed rows)
CREATE OR REPLACE FUNCTION private.recalculate_event_counters()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.categories c
  SET event_count = sub.cnt
  FROM (
    SELECT c2.id, COUNT(e.id)::INTEGER AS cnt
    FROM public.categories c2
    LEFT JOIN public.events e ON e.category_id = c2.id AND e.status = 'approved'
    GROUP BY c2.id
  ) sub
  WHERE c.id = sub.id AND c.event_count IS DISTINCT FROM sub.cnt;

  UPDATE public.wards w
  SET event_count = sub.cnt
  FROM (
    SELECT w2.id, COUNT(e.id)::INTEGER AS cnt
    FROM public.wards w2
    LEFT JOIN public.events e ON e.ward_id = w2.id AND e.status = 'approved'
    GROUP BY w2.id
  ) sub
  WHERE w.id = sub.id AND w.event_count IS DISTINCT FROM sub.cnt;

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_recalculate_event_counters ON public.events;
CREATE TRIGGER trg_recalculate_event_counters
  AFTER INSERT OR UPDATE OF status, category_id, ward_id OR DELETE ON public.events
  FOR EACH STATEMENT EXECUTE FUNCTION private.recalculate_event_counters();

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS) & GRANTS
-- ============================================================================

ALTER TABLE public.authorized_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.festivals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.authorized_admins FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.authorized_admins TO authenticated;

DROP POLICY IF EXISTS authorized_admins_policy ON public.authorized_admins;
CREATE POLICY authorized_admins_policy ON public.authorized_admins
  FOR ALL TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

-- Table Grants for PostgREST Data API
REVOKE ALL ON public.profiles FROM anon;
REVOKE DELETE ON public.profiles FROM authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT SELECT ON public.wards, public.categories, public.festivals, public.events TO anon;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.events, public.rsvps, public.saved_events TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.wards, public.categories, public.festivals TO authenticated;

-- WARDS policies
DROP POLICY IF EXISTS wards_select_all ON public.wards;
CREATE POLICY wards_select_all ON public.wards
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS wards_admin_write ON public.wards;
CREATE POLICY wards_admin_write ON public.wards
  FOR ALL TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

-- CATEGORIES policies
DROP POLICY IF EXISTS categories_select_all ON public.categories;
CREATE POLICY categories_select_all ON public.categories
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS categories_admin_write ON public.categories;
CREATE POLICY categories_admin_write ON public.categories
  FOR ALL TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

-- FESTIVALS policies
DROP POLICY IF EXISTS festivals_select_all ON public.festivals;
CREATE POLICY festivals_select_all ON public.festivals
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS festivals_admin_write ON public.festivals;
CREATE POLICY festivals_admin_write ON public.festivals
  FOR ALL TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

-- PROFILES policies (strictly owner or admin; never anon)
DROP POLICY IF EXISTS profiles_select_policy ON public.profiles;
CREATE POLICY profiles_select_policy ON public.profiles
  FOR SELECT TO authenticated
  USING (
    id = (SELECT auth.uid())
    OR (SELECT private.is_admin())
  );

DROP POLICY IF EXISTS profiles_insert_self ON public.profiles;
CREATE POLICY profiles_insert_self ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (id = (SELECT auth.uid()) AND role IN ('user', 'organizer'));

DROP POLICY IF EXISTS profiles_update_self ON public.profiles;
CREATE POLICY profiles_update_self ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()) OR (SELECT private.is_admin()))
  WITH CHECK (
    (SELECT private.is_admin())
    OR (
      id = (SELECT auth.uid())
      AND role = (SELECT p.role FROM public.profiles p WHERE p.id = (SELECT auth.uid()))
    )
  );

-- EVENTS policies
DROP POLICY IF EXISTS events_select_policy ON public.events;
CREATE POLICY events_select_policy ON public.events
  FOR SELECT TO anon, authenticated
  USING (
    status = 'approved'
    OR organizer_id = (SELECT auth.uid())
    OR (SELECT private.is_admin())
  );

DROP POLICY IF EXISTS events_insert_organizer ON public.events;
CREATE POLICY events_insert_organizer ON public.events
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT private.is_admin())
    OR (
      organizer_id = (SELECT auth.uid())
      AND (SELECT private.is_organizer_or_admin())
      AND status = 'pending'
      AND is_featured = false
      AND rsvp_count = 0
    )
  );

DROP POLICY IF EXISTS events_update_owner_or_admin ON public.events;
CREATE POLICY events_update_owner_or_admin ON public.events
  FOR UPDATE TO authenticated
  USING (organizer_id = (SELECT auth.uid()) OR (SELECT private.is_admin()))
  WITH CHECK (organizer_id = (SELECT auth.uid()) OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS events_delete_owner_or_admin ON public.events;
CREATE POLICY events_delete_owner_or_admin ON public.events
  FOR DELETE TO authenticated
  USING (organizer_id = (SELECT auth.uid()) OR (SELECT private.is_admin()));

-- RSVPS policies (only on approved events)
DROP POLICY IF EXISTS rsvps_select_own ON public.rsvps;
CREATE POLICY rsvps_select_own ON public.rsvps
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS rsvps_insert_own ON public.rsvps;
CREATE POLICY rsvps_insert_own ON public.rsvps
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_id AND e.status = 'approved'
    )
  );

DROP POLICY IF EXISTS rsvps_update_own ON public.rsvps;
CREATE POLICY rsvps_update_own ON public.rsvps
  FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS rsvps_delete_own ON public.rsvps;
CREATE POLICY rsvps_delete_own ON public.rsvps
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- SAVED EVENTS policies (only on approved events)
DROP POLICY IF EXISTS saved_events_select_own ON public.saved_events;
CREATE POLICY saved_events_select_own ON public.saved_events
  FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS saved_events_insert_own ON public.saved_events;
CREATE POLICY saved_events_insert_own ON public.saved_events
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_id AND e.status = 'approved'
    )
  );

DROP POLICY IF EXISTS saved_events_delete_own ON public.saved_events;
CREATE POLICY saved_events_delete_own ON public.saved_events
  FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- ============================================================================
-- 6. AUTHORIZED ADMIN EMAILS (NO PASSWORDS STORED IN SQL)
-- ============================================================================

INSERT INTO public.authorized_admins (email) VALUES
  ('gowdaroshan49@gmail.com'),
  ('harshith1349@gmail.com')
ON CONFLICT (email) DO NOTHING;

INSERT INTO public.profiles (id, name, email, role)
SELECT
  u.id,
  COALESCE(NULLIF(trim(u.raw_user_meta_data ->> 'name'), ''), split_part(u.email, '@', 1)),
  u.email,
  'admin'
FROM auth.users u
WHERE lower(u.email) IN ('gowdaroshan49@gmail.com', 'harshith1349@gmail.com')
ON CONFLICT (id) DO UPDATE SET role = 'admin';
