-- 1. Enrich profiles with Discord fields and created_at
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS discord_username TEXT,
  ADD COLUMN IF NOT EXISTS discord_id TEXT,
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now();

-- 2. Add max_servers to store_plans and cloud_whitelist, and server to store_orders
ALTER TABLE public.store_plans
  ADD COLUMN IF NOT EXISTS max_servers INTEGER NOT NULL DEFAULT 1;

UPDATE public.store_plans SET max_servers = 1 WHERE duration_days = 7;
UPDATE public.store_plans SET max_servers = 2 WHERE duration_days = 30;
UPDATE public.store_plans SET max_servers = 4 WHERE duration_days IS NULL;

ALTER TABLE public.cloud_whitelist
  ADD COLUMN IF NOT EXISTS max_servers INTEGER NOT NULL DEFAULT 1;

ALTER TABLE public.store_orders
  ADD COLUMN IF NOT EXISTS server TEXT NOT NULL DEFAULT '1';

ALTER TABLE public.store_orders
  DROP CONSTRAINT IF EXISTS store_orders_server_check;
ALTER TABLE public.store_orders
  ADD CONSTRAINT store_orders_server_check CHECK (server IN ('1', '3', '4', '5'));

-- 3. Create whitelist_servers table (4-step structure: CREATE -> GRANT -> RLS -> POLICIES)
CREATE TABLE IF NOT EXISTS public.whitelist_servers (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  whitelist_id BIGINT NOT NULL REFERENCES public.cloud_whitelist(id) ON DELETE CASCADE,
  server TEXT NOT NULL CHECK (server IN ('1', '3', '4', '5')),
  nick TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (whitelist_id, server)
);

CREATE INDEX IF NOT EXISTS idx_whitelist_servers_nick_server
  ON public.whitelist_servers (lower(nick), server);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.whitelist_servers TO authenticated;
GRANT ALL ON public.whitelist_servers TO service_role;

ALTER TABLE public.whitelist_servers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own whitelist servers" ON public.whitelist_servers;
CREATE POLICY "Users can view own whitelist servers"
  ON public.whitelist_servers
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.cloud_whitelist w
      WHERE w.id = whitelist_id AND w.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admins can manage whitelist servers" ON public.whitelist_servers;
CREATE POLICY "Admins can manage whitelist servers"
  ON public.whitelist_servers
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Backfill existing whitelist rows into server 1
INSERT INTO public.whitelist_servers (whitelist_id, server, nick)
SELECT w.id, '1', w.nick
FROM public.cloud_whitelist w
ON CONFLICT (whitelist_id, server) DO NOTHING;

-- 4. Ensure admins can manage store_blocks and delete non-paid store_orders
DROP POLICY IF EXISTS "Admins can manage store blocks" ON public.store_blocks;
CREATE POLICY "Admins can manage store blocks"
  ON public.store_blocks
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can delete non-paid orders" ON public.store_orders;
CREATE POLICY "Admins can delete non-paid orders"
  ON public.store_orders
  FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin') AND status <> 'paid');

-- 5. Update handle_topzera_user to sync Discord metadata and verify email before admin grant
CREATE OR REPLACE FUNCTION public.handle_topzera_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_display TEXT;
  v_username TEXT;
  v_discord_id TEXT;
  v_avatar TEXT;
BEGIN
  v_display := coalesce(
    NEW.raw_user_meta_data->'custom_claims'->>'global_name',
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'name',
    NEW.raw_user_meta_data->>'display_name',
    ''
  );
  v_username := coalesce(
    NEW.raw_user_meta_data->>'preferred_username',
    NEW.raw_user_meta_data->>'user_name',
    NEW.raw_user_meta_data->>'name'
  );
  v_discord_id := coalesce(
    NEW.raw_user_meta_data->>'provider_id',
    NEW.raw_user_meta_data->>'sub'
  );
  v_avatar := coalesce(
    NEW.raw_user_meta_data->>'avatar_url',
    NEW.raw_user_meta_data->>'picture'
  );

  INSERT INTO public.profiles(id, display_name, avatar_url, discord_username, discord_id, email)
  VALUES (NEW.id, v_display, v_avatar, v_username, v_discord_id, NEW.email)
  ON CONFLICT (id) DO UPDATE SET
    display_name = CASE WHEN EXCLUDED.display_name <> '' THEN EXCLUDED.display_name ELSE public.profiles.display_name END,
    avatar_url = coalesce(EXCLUDED.avatar_url, public.profiles.avatar_url),
    discord_username = coalesce(EXCLUDED.discord_username, public.profiles.discord_username),
    discord_id = coalesce(EXCLUDED.discord_id, public.profiles.discord_id),
    email = coalesce(EXCLUDED.email, public.profiles.email);

  INSERT INTO public.user_roles(user_id, role)
  VALUES (NEW.id, 'user')
  ON CONFLICT DO NOTHING;

  IF lower(coalesce(NEW.email, '')) = 'matheushenriquexw@gmail.com'
     AND NEW.email_confirmed_at IS NOT NULL THEN
    INSERT INTO public.user_roles(user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN NEW;
END;
$function$;

-- 6. Update check_topzera_nick to support optional server parameter (1, 3, 4, 5)
DROP FUNCTION IF EXISTS public.check_topzera_nick(text);
CREATE OR REPLACE FUNCTION public.check_topzera_nick(p_nick text, p_server text DEFAULT NULL)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS(
    SELECT 1
    FROM public.cloud_whitelist w
    LEFT JOIN public.whitelist_servers ws ON ws.whitelist_id = w.id
    WHERE w.ativo
      AND (w.expires_at IS NULL OR w.expires_at > now())
      AND NOT public.store_is_blocked(w.user_id, p_nick)
      AND NOT public.store_is_blocked(w.user_id, w.nick)
      AND (
        (p_server IS NULL AND (lower(w.nick) = lower(p_nick) OR lower(ws.nick) = lower(p_nick)))
        OR
        (p_server IS NOT NULL AND ws.server = p_server AND lower(ws.nick) = lower(p_nick))
      )
  )
$function$;

GRANT EXECUTE ON FUNCTION public.check_topzera_nick(text, text) TO anon, authenticated, service_role;

-- 7. Update claim_store_trial to accept server (default '1') and bind whitelist_servers
DROP FUNCTION IF EXISTS public.claim_store_trial(uuid, text, text);
CREATE OR REPLACE FUNCTION public.claim_store_trial(p_user uuid, p_nick text, p_ip text, p_server text DEFAULT '1')
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_wl_id BIGINT;
BEGIN
  IF p_server NOT IN ('1', '3', '4', '5') THEN
    RAISE EXCEPTION 'Servidor inválido. Escolha BRP 1, 3, 4 ou 5.';
  END IF;
  IF public.store_is_blocked(p_user, p_nick) THEN
    RAISE EXCEPTION 'Conta ou nick bloqueado.';
  END IF;
  IF p_nick !~ '^[A-Za-z0-9_\[\].$()=@]{3,24}$' THEN
    RAISE EXCEPTION 'Nick inválido (3 a 24 caracteres).';
  END IF;
  IF EXISTS(SELECT 1 FROM public.cloud_whitelist WHERE lower(nick) = lower(p_nick))
     OR EXISTS(SELECT 1 FROM public.whitelist_servers WHERE lower(nick) = lower(p_nick)) THEN
    RAISE EXCEPTION 'Este nick já possui ou já teve acesso.';
  END IF;

  INSERT INTO public.trial_claims(user_id, ip_hash, nick) VALUES (p_user, p_ip, lower(p_nick));

  INSERT INTO public.cloud_whitelist(nick, produto, pago, ativo, user_id, expires_at, max_servers)
  VALUES (p_nick, 'Teste grátis', false, true, p_user, now() + interval '3 days', 1)
  RETURNING id INTO v_wl_id;

  INSERT INTO public.whitelist_servers(whitelist_id, server, nick)
  VALUES (v_wl_id, p_server, p_nick)
  ON CONFLICT (whitelist_id, server) DO UPDATE SET nick = EXCLUDED.nick, updated_at = now();
EXCEPTION
  WHEN unique_violation THEN
    RAISE EXCEPTION 'Teste já resgatado por esta conta, conexão ou nick.';
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.claim_store_trial(uuid, text, text, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_store_trial(uuid, text, text, text) TO service_role;

-- 8. Update confirm_store_payment to apply max_servers and bind whitelist_servers
CREATE OR REPLACE FUNCTION public.confirm_store_payment(
  p_order uuid,
  p_payment text,
  p_status text,
  p_cents integer,
  p_currency text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  o public.store_orders;
  d int;
  v_max_servers int;
  w public.cloud_whitelist;
  expiry timestamptz;
  v_wl_id BIGINT;
BEGIN
  SELECT * INTO o FROM public.store_orders WHERE id = p_order FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;

  IF p_status IN ('refunded', 'charged_back') THEN
    IF o.payment_id = p_payment AND o.status = 'paid' THEN
      UPDATE public.store_orders SET status = p_status::public.order_status WHERE id = o.id;
      UPDATE public.cloud_whitelist SET ativo = false WHERE order_id = o.id;
    END IF;
    RETURN false;
  END IF;

  IF p_status <> 'approved' OR p_currency <> 'BRL' OR p_cents <> o.price_cents OR o.status <> 'pending' THEN
    RETURN false;
  END IF;

  SELECT duration_days, max_servers INTO d, v_max_servers FROM public.store_plans WHERE id = o.plan_id;
  SELECT * INTO w FROM public.cloud_whitelist WHERE lower(nick) = lower(o.nick) FOR UPDATE;

  IF FOUND AND w.user_id IS DISTINCT FROM o.user_id THEN
    RAISE EXCEPTION 'Nick pertence a outra conta';
  END IF;

  IF d IS NULL OR (w.id IS NOT NULL AND w.pago AND w.expires_at IS NULL) THEN
    expiry = NULL;
  ELSE
    expiry = greatest(now(), coalesce(w.expires_at, now())) + make_interval(days => d);
  END IF;

  UPDATE public.store_orders
  SET status = 'paid', payment_id = p_payment, hidden_at = NULL, pix_code = NULL, pix_image = NULL
  WHERE id = o.id AND status = 'pending';

  IF w.id IS NULL THEN
    INSERT INTO public.cloud_whitelist(nick, produto, pago, ativo, user_id, order_id, expires_at, max_servers)
    VALUES (
      o.nick,
      o.plan_name,
      true,
      NOT public.store_is_blocked(o.user_id, o.nick),
      o.user_id,
      o.id,
      expiry,
      coalesce(v_max_servers, 1)
    )
    RETURNING id INTO v_wl_id;
  ELSE
    UPDATE public.cloud_whitelist
    SET produto = o.plan_name,
        pago = true,
        ativo = NOT public.store_is_blocked(o.user_id, o.nick),
        order_id = o.id,
        expires_at = expiry,
        max_servers = greatest(coalesce(w.max_servers, 1), coalesce(v_max_servers, 1)),
        data_liberacao = now()
    WHERE id = w.id
    RETURNING id INTO v_wl_id;
  END IF;

  INSERT INTO public.whitelist_servers(whitelist_id, server, nick)
  VALUES (v_wl_id, coalesce(o.server, '1'), o.nick)
  ON CONFLICT (whitelist_id, server) DO UPDATE SET nick = EXCLUDED.nick, updated_at = now();

  RETURN true;
END;
$function$;
