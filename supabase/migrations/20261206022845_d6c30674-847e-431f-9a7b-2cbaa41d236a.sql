-- Limits remain unconfigured until the owner supplies them.
UPDATE public.store_plans SET max_servers = 0 WHERE id IS NOT NULL;
ALTER TABLE public.store_plans ADD CONSTRAINT store_plans_server_limit CHECK (max_servers BETWEEN 0 AND 4);
REVOKE UPDATE ON public.profiles FROM authenticated;
DROP POLICY IF EXISTS profiles_update ON public.profiles;
DROP POLICY IF EXISTS "Admins can delete non-paid orders" ON public.store_orders;
REVOKE DELETE ON public.store_orders FROM authenticated;
DROP POLICY IF EXISTS "Admins can manage store blocks" ON public.store_blocks;
-- Public lookup returns only a boolean; only the server can call its privileged implementation.
REVOKE ALL ON FUNCTION public.check_topzera_nick(text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_topzera_nick(text,text) TO service_role;
CREATE OR REPLACE FUNCTION public.handle_topzera_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 INSERT INTO public.profiles(id, display_name, email, created_at) VALUES(NEW.id, '', NEW.email, NEW.created_at)
 ON CONFLICT(id) DO UPDATE SET email=EXCLUDED.email;
 INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'user') ON CONFLICT DO NOTHING;
 IF lower(coalesce(NEW.email,''))='matheushenriquexw@gmail.com' AND NEW.email_confirmed_at IS NOT NULL THEN
 INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'admin') ON CONFLICT DO NOTHING;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.handle_topzera_user() FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.bind_store_server(p_id bigint,p_server text,p_nick text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE w public.cloud_whitelist; used_count integer;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Acesso negado'; END IF;
 IF p_server NOT IN ('1','3','4','5') OR p_nick !~ '^[A-Za-z0-9_\[\].$()=@]{3,24}$' THEN RAISE EXCEPTION 'Nick ou servidor inválido'; END IF;
 SELECT * INTO w FROM public.cloud_whitelist WHERE id=p_id AND user_id=auth.uid() FOR UPDATE;
 IF NOT FOUND OR NOT w.ativo OR (w.expires_at IS NOT NULL AND w.expires_at<=now()) THEN RAISE EXCEPTION 'Acesso indisponível'; END IF;
 IF public.store_is_blocked(w.user_id,p_nick) OR public.store_is_blocked(w.user_id,w.nick) THEN RAISE EXCEPTION 'Conta ou nick bloqueado'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(lower(p_nick)||':'||p_server,0));
 IF EXISTS(SELECT 1 FROM public.whitelist_servers s JOIN public.cloud_whitelist a ON a.id=s.whitelist_id WHERE s.server=p_server AND lower(s.nick)=lower(p_nick) AND a.user_id IS DISTINCT FROM auth.uid()) THEN RAISE EXCEPTION 'Este nick pertence a outra conta neste servidor'; END IF;
 SELECT count(*) INTO used_count FROM public.whitelist_servers WHERE whitelist_id=p_id AND server<>p_server;
 IF used_count>=w.max_servers THEN RAISE EXCEPTION 'Limite de servidores atingido'; END IF;
 INSERT INTO public.whitelist_servers(whitelist_id,server,nick) VALUES(p_id,p_server,p_nick)
 ON CONFLICT(whitelist_id,server) DO UPDATE SET nick=EXCLUDED.nick,updated_at=now();
END $$;
REVOKE ALL ON FUNCTION public.bind_store_server(bigint,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.bind_store_server(bigint,text,text) TO authenticated,service_role;
-- Direct writes must not circumvent plan limits.
REVOKE INSERT,UPDATE,DELETE ON public.whitelist_servers FROM authenticated;
GRANT SELECT ON public.whitelist_servers TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.store_blocks TO authenticated;
