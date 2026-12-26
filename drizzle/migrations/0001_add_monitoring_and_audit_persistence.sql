CREATE TABLE public.monitor_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  check_type text NOT NULL CHECK (check_type IN ('uptime', 'ssl', 'broken_links', 'meta', 'perf')),
  status text NOT NULL CHECK (status IN ('up', 'down', 'degraded')),
  http_code integer,
  latency_ms integer,
  ssl_days_left integer,
  error text,
  checked_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT monitor_checks_site_type_checked_unique UNIQUE (site_id, check_type, checked_at)
);
CREATE INDEX monitor_checks_site_checked_idx ON public.monitor_checks (site_id, checked_at DESC);
GRANT SELECT, INSERT, DELETE ON public.monitor_checks TO authenticated;
GRANT ALL ON public.monitor_checks TO service_role;
ALTER TABLE public.monitor_checks ENABLE ROW LEVEL SECURITY;
CREATE POLICY monitor_checks_select_own ON public.monitor_checks FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = monitor_checks.site_id AND s.user_id = (select auth.uid())));
CREATE POLICY monitor_checks_insert_own ON public.monitor_checks FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = monitor_checks.site_id AND s.user_id = (select auth.uid())));
CREATE POLICY monitor_checks_delete_own ON public.monitor_checks FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = monitor_checks.site_id AND s.user_id = (select auth.uid())));

CREATE TABLE public.alert_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  check_type text NOT NULL,
  from_status text CHECK (from_status IS NULL OR from_status IN ('up', 'down', 'degraded')),
  to_status text NOT NULL CHECK (to_status IN ('up', 'down', 'degraded')),
  channel text NOT NULL CHECK (channel IN ('email', 'slack', 'whatsapp', 'dashboard')),
  payload jsonb,
  sent_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX alert_logs_site_sent_idx ON public.alert_logs (site_id, sent_at DESC);
GRANT SELECT, INSERT, DELETE ON public.alert_logs TO authenticated;
GRANT ALL ON public.alert_logs TO service_role;
ALTER TABLE public.alert_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY alert_logs_select_own ON public.alert_logs FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = alert_logs.site_id AND s.user_id = (select auth.uid())));
CREATE POLICY alert_logs_insert_own ON public.alert_logs FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = alert_logs.site_id AND s.user_id = (select auth.uid())));
CREATE POLICY alert_logs_delete_own ON public.alert_logs FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = alert_logs.site_id AND s.user_id = (select auth.uid())));

CREATE TABLE public.audit_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_id uuid NOT NULL REFERENCES public.sites(id) ON DELETE CASCADE,
  severity text NOT NULL CHECK (severity IN ('low', 'medium', 'high')),
  diagnosis text NOT NULL,
  suggested_fixes jsonb NOT NULL DEFAULT '[]'::jsonb,
  confidence numeric CHECK (confidence IS NULL OR (confidence >= 0 AND confidence <= 1)),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_reports_site_created_idx ON public.audit_reports (site_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.audit_reports TO authenticated;
GRANT ALL ON public.audit_reports TO service_role;
ALTER TABLE public.audit_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY audit_reports_select_own ON public.audit_reports FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = audit_reports.site_id AND s.user_id = (select auth.uid())));
CREATE POLICY audit_reports_insert_own ON public.audit_reports FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = audit_reports.site_id AND s.user_id = (select auth.uid())));
CREATE POLICY audit_reports_delete_own ON public.audit_reports FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.sites s WHERE s.id = audit_reports.site_id AND s.user_id = (select auth.uid())));

CREATE OR REPLACE VIEW public.monitor_health_daily WITH (security_invoker = true) AS
SELECT site_id, checked_at::date AS check_date, status, count(*)::integer AS status_count
FROM public.monitor_checks
WHERE checked_at >= now() - interval '31 days'
GROUP BY site_id, checked_at::date, status;
GRANT SELECT ON public.monitor_health_daily TO authenticated, service_role;

CREATE TABLE public.track_rate_limits (
  site_key text NOT NULL,
  ip_hash text NOT NULL,
  window_start timestamptz NOT NULL,
  request_count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (site_key, ip_hash, window_start)
);
CREATE INDEX track_rate_limits_window_idx ON public.track_rate_limits (window_start);
GRANT ALL ON public.track_rate_limits TO service_role;
ALTER TABLE public.track_rate_limits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.check_track_rate_limit(p_site_key text, p_ip_hash text, p_limit integer DEFAULT 60)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_window timestamptz := date_trunc('minute', now());
  v_count integer;
BEGIN
  IF p_limit < 1 OR p_limit > 1000 OR length(p_site_key) > 64 OR length(p_ip_hash) <> 64 THEN
    RETURN false;
  END IF;
  INSERT INTO public.track_rate_limits (site_key, ip_hash, window_start, request_count)
  VALUES (p_site_key, p_ip_hash, v_window, 1)
  ON CONFLICT (site_key, ip_hash, window_start)
  DO UPDATE SET request_count = public.track_rate_limits.request_count + 1
  RETURNING request_count INTO v_count;
  DELETE FROM public.track_rate_limits WHERE window_start < v_window - interval '2 minutes';
  RETURN v_count <= p_limit;
END;
$function$;
REVOKE ALL ON FUNCTION public.check_track_rate_limit(text, text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_track_rate_limit(text, text, integer) TO service_role;

CREATE OR REPLACE FUNCTION public.log_monitor_status_transition()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_previous_status text;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.site_id::text || ':' || NEW.check_type, 0));
  SELECT mc.status INTO v_previous_status
  FROM public.monitor_checks mc
  WHERE mc.site_id = NEW.site_id
    AND mc.check_type = NEW.check_type
    AND (mc.checked_at < NEW.checked_at OR (mc.checked_at = NEW.checked_at AND mc.id < NEW.id))
  ORDER BY mc.checked_at DESC, mc.id DESC
  LIMIT 1;

  IF (v_previous_status = 'up' AND NEW.status = 'down')
     OR (v_previous_status = 'down' AND NEW.status = 'up') THEN
    INSERT INTO public.alert_logs (site_id, check_type, from_status, to_status, channel, payload)
    VALUES (NEW.site_id, NEW.check_type, v_previous_status, NEW.status, 'dashboard', jsonb_build_object('monitor_check_id', NEW.id, 'checked_at', NEW.checked_at));
  END IF;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER monitor_checks_status_transition_alert
AFTER INSERT ON public.monitor_checks
FOR EACH ROW EXECUTE FUNCTION public.log_monitor_status_transition();