CREATE TABLE public.trial_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  nick text NOT NULL,
  server text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);
GRANT SELECT ON public.trial_requests TO authenticated;
GRANT ALL ON public.trial_requests TO service_role;
ALTER TABLE public.trial_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY trial_requests_read ON public.trial_requests FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.store_downloads (
  key text PRIMARY KEY,
  path text NOT NULL,
  file_name text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.store_downloads TO authenticated;
GRANT ALL ON public.store_downloads TO service_role;
ALTER TABLE public.store_downloads ENABLE ROW LEVEL SECURITY;
CREATE POLICY downloads_admin ON public.store_downloads FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE POLICY downloads_files_admin ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'downloads' AND public.has_role(auth.uid(),'admin'))
  WITH CHECK (bucket_id = 'downloads' AND public.has_role(auth.uid(),'admin'));