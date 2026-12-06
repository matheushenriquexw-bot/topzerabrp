DROP FUNCTION public.bind_store_server(bigint,text,text);
CREATE FUNCTION public.bind_store_server(p_user uuid,p_id bigint,p_server text,p_nick text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE w public.cloud_whitelist; used_count integer;
BEGIN
 IF p_user IS NULL THEN RAISE EXCEPTION 'Acesso negado'; END IF;
 IF p_server NOT IN ('1','3','4','5') OR p_nick !~ '^[A-Za-z0-9_\[\].$()=@]{3,24}$' THEN RAISE EXCEPTION 'Nick ou servidor inválido'; END IF;
 SELECT * INTO w FROM public.cloud_whitelist WHERE id=p_id AND user_id=p_user FOR UPDATE;
 IF NOT FOUND OR NOT w.ativo OR (w.expires_at IS NOT NULL AND w.expires_at<=now()) THEN RAISE EXCEPTION 'Acesso indisponível'; END IF;
 IF public.store_is_blocked(w.user_id,p_nick) OR public.store_is_blocked(w.user_id,w.nick) THEN RAISE EXCEPTION 'Conta ou nick bloqueado'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(lower(p_nick)||':'||p_server,0));
 IF EXISTS(SELECT 1 FROM public.whitelist_servers s JOIN public.cloud_whitelist a ON a.id=s.whitelist_id WHERE s.server=p_server AND lower(s.nick)=lower(p_nick) AND a.user_id IS DISTINCT FROM p_user) THEN RAISE EXCEPTION 'Este nick pertence a outra conta neste servidor'; END IF;
 SELECT count(*) INTO used_count FROM public.whitelist_servers WHERE whitelist_id=p_id AND server<>p_server;
 IF used_count>=w.max_servers THEN RAISE EXCEPTION 'Limite de servidores atingido'; END IF;
 INSERT INTO public.whitelist_servers(whitelist_id,server,nick) VALUES(p_id,p_server,p_nick)
 ON CONFLICT(whitelist_id,server) DO UPDATE SET nick=EXCLUDED.nick,updated_at=now();
END $$;
REVOKE ALL ON FUNCTION public.bind_store_server(uuid,bigint,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bind_store_server(uuid,bigint,text,text) TO service_role;
ALTER TABLE public.store_orders ADD COLUMN duration_days integer, ADD COLUMN max_servers integer NOT NULL DEFAULT 1;
UPDATE public.store_orders o SET duration_days=p.duration_days FROM public.store_plans p WHERE p.id=o.plan_id;
CREATE OR REPLACE FUNCTION public.confirm_store_payment(p_order uuid,p_payment text,p_status text,p_cents integer,p_currency text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE o public.store_orders; w public.cloud_whitelist; expiry timestamptz; v_id bigint;
BEGIN
 SELECT * INTO o FROM public.store_orders WHERE id=p_order FOR UPDATE;
 IF NOT FOUND THEN RETURN false; END IF;
 IF p_status IN ('refunded','charged_back') THEN
 IF o.payment_id=p_payment AND o.status='paid' THEN
 UPDATE public.store_orders SET status=p_status::public.order_status WHERE id=o.id;
 UPDATE public.cloud_whitelist SET ativo=false WHERE order_id=o.id;
 END IF;
 RETURN false;
 END IF;
 IF p_status<>'approved' OR p_currency<>'BRL' OR p_cents<>o.price_cents OR o.status<>'pending' THEN RETURN false; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(lower(o.nick),0));
 SELECT * INTO w FROM public.cloud_whitelist WHERE lower(nick)=lower(o.nick) FOR UPDATE;
 IF FOUND AND w.user_id IS DISTINCT FROM o.user_id THEN RAISE EXCEPTION 'Nick pertence a outra conta'; END IF;
 IF EXISTS(SELECT 1 FROM public.whitelist_servers s JOIN public.cloud_whitelist a ON a.id=s.whitelist_id WHERE s.server=o.server AND lower(s.nick)=lower(o.nick) AND a.user_id IS DISTINCT FROM o.user_id) THEN RAISE EXCEPTION 'Nick pertence a outra conta'; END IF;
 IF o.duration_days IS NULL OR (w.id IS NOT NULL AND w.pago AND w.expires_at IS NULL) THEN expiry=NULL;
 ELSE expiry=greatest(now(),coalesce(w.expires_at,now()))+make_interval(days=>o.duration_days); END IF;
 UPDATE public.store_orders SET status='paid',payment_id=p_payment,hidden_at=NULL,pix_code=NULL,pix_image=NULL WHERE id=o.id AND status='pending';
 IF w.id IS NULL THEN
 INSERT INTO public.cloud_whitelist(nick,produto,pago,ativo,user_id,order_id,expires_at,max_servers) VALUES(o.nick,o.plan_name,true,NOT public.store_is_blocked(o.user_id,o.nick),o.user_id,o.id,expiry,o.max_servers) RETURNING id INTO v_id;
 ELSE
 UPDATE public.cloud_whitelist SET produto=o.plan_name,pago=true,ativo=NOT public.store_is_blocked(o.user_id,o.nick),order_id=o.id,expires_at=expiry,max_servers=greatest(w.max_servers,o.max_servers),data_liberacao=now() WHERE id=w.id RETURNING id INTO v_id;
 END IF;
 INSERT INTO public.whitelist_servers(whitelist_id,server,nick) VALUES(v_id,o.server,o.nick) ON CONFLICT(whitelist_id,server) DO UPDATE SET nick=EXCLUDED.nick,updated_at=now();
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.confirm_store_payment(uuid,text,text,integer,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_store_payment(uuid,text,text,integer,text) TO service_role;
