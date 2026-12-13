BEGIN;

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  password_hash TEXT NOT NULL,
  profile_details JSONB NOT NULL DEFAULT '{}',
  first_name TEXT,
  last_name TEXT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE CHECK (email = lower(email)),
  phone TEXT,
  location TEXT DEFAULT 'Dubai, UAE',
  school TEXT,
  curriculum TEXT DEFAULT 'British (IGCSE/A-Level)',
  grade_level TEXT DEFAULT 'Year 12',
  target_major TEXT,
  volunteer_hours_verified INTEGER DEFAULT 0,
  study_streak INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. STUDENT ACTIVITIES & VOLUNTEERING TABLE
CREATE TABLE IF NOT EXISTS public.student_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('volunteering', 'leadership', 'club', 'competition', 'honor')),
  organization TEXT NOT NULL,
  role TEXT NOT NULL,
  hours INTEGER DEFAULT 0,
  description TEXT,
  verified BOOLEAN DEFAULT false,
  date_completed DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. EXAM SESSIONS & AI GRADING LOGS
CREATE TABLE IF NOT EXISTS public.exam_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  curriculum TEXT NOT NULL,
  subject TEXT NOT NULL,
  question_id TEXT,
  question_text TEXT NOT NULL,
  student_answer TEXT NOT NULL,
  awarded_marks INTEGER NOT NULL,
  max_marks INTEGER NOT NULL,
  percentage INTEGER NOT NULL,
  grade_label TEXT NOT NULL,
  feedback JSONB NOT NULL,
  model_answer TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. SAVED UNIVERSITIES & APPLICATIONS
CREATE TABLE IF NOT EXISTS public.saved_universities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  university_id TEXT NOT NULL,
  status TEXT DEFAULT 'target' CHECK (status IN ('target', 'reach', 'safety', 'applied', 'accepted')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. MUADALA (EQUIVALENCY) PROGRESS TRACKER
CREATE TABLE IF NOT EXISTS public.muadala_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  curriculum TEXT NOT NULL,
  step_number INTEGER NOT NULL,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  notes TEXT,
  UNIQUE(user_id, curriculum, step_number)
);

-- 6. SUBSCRIPTIONS & ENTITLEMENTS
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT UNIQUE,
  plan_tier TEXT DEFAULT 'free' CHECK (plan_tier IN ('free', 'pro_monthly', 'pro_annual')),
  status TEXT DEFAULT 'active',
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_activities_user ON public.student_activities(user_id);
CREATE INDEX IF NOT EXISTS idx_exam_user ON public.exam_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_unis_user ON public.saved_universities(user_id);
CREATE INDEX IF NOT EXISTS idx_muadala_user ON public.muadala_progress(user_id);

CREATE TABLE IF NOT EXISTS public.login_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT now() + interval '7 days'
);
CREATE INDEX IF NOT EXISTS idx_login_sessions_expiry ON public.login_sessions(expires_at);

CREATE TABLE IF NOT EXISTS public.auth_attempts (
  scope TEXT NOT NULL,
  subject TEXT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  attempts INTEGER NOT NULL,
  PRIMARY KEY (scope, subject)
);
CREATE INDEX IF NOT EXISTS idx_auth_attempts_window ON public.auth_attempts(window_start);

COMMIT;
