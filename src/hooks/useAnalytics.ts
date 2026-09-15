import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Site {
  id: string;
  name: string;
  domain: string;
  site_key: string;
  status: string;
}

export interface PageViewRow {
  id: string;
  site_id: string;
  path: string;
  referrer: string;
  country: string;
  country_flag: string;
  device: string;
  browser: string;
  session_id: string;
  duration_seconds: number;
  is_bounce: boolean;
  created_at: string;
}

const dayKey = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });

const countBy = <T,>(rows: T[], pick: (row: T) => string) => {
  const map = new Map<string, number>();
  rows.forEach((row) => {
    const key = pick(row) || "Unknown";
    map.set(key, (map.get(key) ?? 0) + 1);
  });
  return map;
};

const toRanked = (map: Map<string, number>, total: number) =>
  [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({
      label,
      value,
      percentage: total ? Math.round((value / total) * 100) : 0,
    }));

export const formatDuration = (seconds: number) => {
  if (!seconds) return "0s";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m ? `${m}m ${s}s` : `${s}s`;
};

export const useSites = () => {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("sites")
      .select("id, name, domain, site_key, status")
      .order("created_at", { ascending: true });
    setSites((data as Site[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { sites, loading, reload: load };
};

export const useAnalytics = (siteId: string | null, days: number) => {
  const [rows, setRows] = useState<PageViewRow[]>([]);
  const [previousRows, setPreviousRows] = useState<PageViewRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!siteId) {
      setRows([]);
      setPreviousRows([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const now = Date.now();
    const start = new Date(now - days * 86400000).toISOString();
    const prevStart = new Date(now - days * 2 * 86400000).toISOString();

    const [current, previous] = await Promise.all([
      supabase.from("page_views").select("*").eq("site_id", siteId).gte("created_at", start).order("created_at"),
      supabase.from("page_views").select("*").eq("site_id", siteId).gte("created_at", prevStart).lt("created_at", start),
    ]);

    setRows((current.data as PageViewRow[]) ?? []);
    setPreviousRows((previous.data as PageViewRow[]) ?? []);
    setLoading(false);
  }, [siteId, days]);

  useEffect(() => {
    load();
  }, [load]);

  // Live updates
  useEffect(() => {
    if (!siteId) return;
    const channel = supabase
      .channel(`page_views_${siteId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "page_views", filter: `site_id=eq.${siteId}` },
        () => load(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [siteId, load]);

  const metrics = useMemo(() => {
    const total = rows.length;
    const visitors = new Set(rows.map((r) => r.session_id)).size;
    const prevVisitors = new Set(previousRows.map((r) => r.session_id)).size;
    const bounces = rows.filter((r) => r.is_bounce).length;
    const prevBounces = previousRows.filter((r) => r.is_bounce).length;
    const bounceRate = total ? Math.round((bounces / total) * 100) : 0;
    const prevBounceRate = previousRows.length ? Math.round((prevBounces / previousRows.length) * 100) : 0;
    const avgDuration = total ? rows.reduce((sum, r) => sum + r.duration_seconds, 0) / total : 0;
    const prevAvgDuration = previousRows.length
      ? previousRows.reduce((sum, r) => sum + r.duration_seconds, 0) / previousRows.length
      : 0;

    const pct = (curr: number, prev: number) =>
      prev ? Math.round(((curr - prev) / prev) * 1000) / 10 : curr ? 100 : 0;

    // Time series
    const buckets = new Map<string, { views: number; sessions: Set<string> }>();
    for (let i = days - 1; i >= 0; i--) {
      buckets.set(dayKey(new Date(Date.now() - i * 86400000).toISOString()), {
        views: 0,
        sessions: new Set(),
      });
    }
    rows.forEach((r) => {
      const key = dayKey(r.created_at);
      const bucket = buckets.get(key);
      if (bucket) {
        bucket.views += 1;
        bucket.sessions.add(r.session_id);
      }
    });
    const series = [...buckets.entries()].map(([date, b]) => ({
      date,
      views: b.views,
      visitors: b.sessions.size,
    }));

    const realtimeCutoff = Date.now() - 5 * 60 * 1000;
    const online = new Set(
      rows.filter((r) => new Date(r.created_at).getTime() > realtimeCutoff).map((r) => r.session_id),
    ).size;

    const flags = new Map<string, string>();
    rows.forEach((r) => flags.set(r.country, r.country_flag));

    return {
      pageViews: total,
      pageViewsChange: pct(total, previousRows.length),
      uniqueVisitors: visitors,
      visitorsChange: pct(visitors, prevVisitors),
      bounceRate,
      bounceRateChange: pct(bounceRate, prevBounceRate),
      avgDuration: formatDuration(avgDuration),
      durationChange: pct(Math.round(avgDuration), Math.round(prevAvgDuration)),
      series,
      online,
      topPages: toRanked(countBy(rows, (r) => r.path), total).slice(0, 6),
      referrers: toRanked(countBy(rows, (r) => r.referrer), total).slice(0, 6),
      countries: toRanked(countBy(rows, (r) => r.country), total)
        .slice(0, 8)
        .map((c) => ({ ...c, flag: flags.get(c.label) ?? "🌍" })),
      devices: toRanked(countBy(rows, (r) => r.device), total),
      browsers: toRanked(countBy(rows, (r) => r.browser), total),
    };
  }, [rows, previousRows, days]);

  return { rows, metrics, loading, reload: load };
};
