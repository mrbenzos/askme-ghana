-- Run this once in your Supabase Project -> SQL Editor
-- Stores the ASKME application state securely (only accessible via Service Role Key)

CREATE TABLE IF NOT EXISTS public.askme_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security with no public policies (server-only via SUPABASE_SERVICE_ROLE_KEY)
ALTER TABLE public.askme_state ENABLE ROW LEVEL SECURITY;
