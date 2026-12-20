BEGIN;

-- 1. User Profiles

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    organization TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Cloud Cost Estimates

CREATE TABLE IF NOT EXISTS public.cost_estimates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL DEFAULT auth.uid()
        REFERENCES auth.users(id) ON DELETE CASCADE,
    provider TEXT NOT NULL,
    region TEXT NOT NULL,
    cpu INTEGER NOT NULL CHECK (cpu BETWEEN 1 AND 32),
    ram INTEGER NOT NULL CHECK (ram BETWEEN 1 AND 128),
    storage INTEGER NOT NULL CHECK (storage BETWEEN 10 AND 1000),
    bandwidth INTEGER NOT NULL CHECK (bandwidth BETWEEN 0 AND 2000),
    hours INTEGER NOT NULL CHECK (hours BETWEEN 0 AND 744),
    monthly_cost NUMERIC(12,2) NOT NULL CHECK (monthly_cost >= 0),
    yearly_cost NUMERIC(12,2) NOT NULL CHECK (yearly_cost >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Cloud Advisor History

CREATE TABLE IF NOT EXISTS public.advisor_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL DEFAULT auth.uid()
        REFERENCES auth.users(id) ON DELETE CASCADE,
    project TEXT NOT NULL,
    expertise TEXT NOT NULL,
    control TEXT NOT NULL,
    traffic TEXT NOT NULL,
    budget NUMERIC(12,2) NOT NULL CHECK (budget >= 0),
    recommended_model TEXT NOT NULL
        CHECK (recommended_model IN ('IaaS', 'PaaS', 'SaaS')),
    suitability_score NUMERIC(5,2) NOT NULL
        CHECK (suitability_score BETWEEN 0 AND 100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. User Preferences

CREATE TABLE IF NOT EXISTS public.user_settings (
    user_id UUID PRIMARY KEY DEFAULT auth.uid()
        REFERENCES auth.users(id) ON DELETE CASCADE,
    provider TEXT DEFAULT 'AWS',
    region TEXT DEFAULT 'India',
    notifications BOOLEAN DEFAULT TRUE,
    recommendations BOOLEAN DEFAULT TRUE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Enable Row Level Security

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cost_estimates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.advisor_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;

-- 6. User-specific Security Policies

DROP POLICY IF EXISTS "Users manage own profile"
ON public.profiles;

CREATE POLICY "Users manage own profile"
ON public.profiles
FOR ALL TO authenticated
USING ((SELECT auth.uid()) = id)
WITH CHECK ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "Users manage own estimates"
ON public.cost_estimates;

CREATE POLICY "Users manage own estimates"
ON public.cost_estimates
FOR ALL TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users manage own advisor history"
ON public.advisor_history;

CREATE POLICY "Users manage own advisor history"
ON public.advisor_history
FOR ALL TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users manage own settings"
ON public.user_settings;

CREATE POLICY "Users manage own settings"
ON public.user_settings
FOR ALL TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

-- 7. Database Permissions

REVOKE ALL ON TABLE
    public.profiles,
    public.cost_estimates,
    public.advisor_history,
    public.user_settings
FROM anon, PUBLIC;

GRANT USAGE ON SCHEMA public TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    public.profiles,
    public.cost_estimates,
    public.advisor_history,
    public.user_settings
TO authenticated;

-- 8. Database Indexes

CREATE INDEX IF NOT EXISTS idx_cost_estimates_user_id
ON public.cost_estimates(user_id);

CREATE INDEX IF NOT EXISTS idx_advisor_history_user_id
ON public.advisor_history(user_id);

-- 9. Automatic Profile and Settings Creation

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN

    INSERT INTO public.profiles (
        id,
        full_name
    )
    VALUES (
        NEW.id,
        NEW.raw_user_meta_data ->> 'full_name'
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.user_settings (
        user_id
    )
    VALUES (
        NEW.id
    )
    ON CONFLICT (user_id) DO NOTHING;

    RETURN NEW;

END;
$$;

-- 10. Authentication Trigger

DROP TRIGGER IF EXISTS on_auth_user_created
ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

REVOKE EXECUTE ON FUNCTION public.handle_new_user()
FROM PUBLIC, anon, authenticated;

COMMIT;