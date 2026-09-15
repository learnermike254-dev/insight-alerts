import { supabase } from "@/integrations/supabase/client";

const paths = ["/", "/pricing", "/blog/analytics-guide", "/docs/getting-started", "/features", "/about"];
const referrers = ["Google", "Direct", "Twitter / X", "GitHub", "Hacker News", "Reddit"];
const countries: [string, string][] = [
  ["Kenya", "🇰🇪"],
  ["United States", "🇺🇸"],
  ["United Kingdom", "🇬🇧"],
  ["Nigeria", "🇳🇬"],
  ["Germany", "🇩🇪"],
  ["India", "🇮🇳"],
  ["Canada", "🇨🇦"],
];
const devices = ["Desktop", "Desktop", "Mobile", "Mobile", "Tablet"];
const browsers = ["Chrome", "Chrome", "Safari", "Firefox", "Edge"];

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

/** Inserts realistic sample traffic for a site over the last `days` days. */
export const generateDemoTraffic = async (siteId: string, days = 14, perDay = 40) => {
  const rows = [];
  for (let d = days - 1; d >= 0; d--) {
    const count = Math.round(perDay * (0.6 + Math.random() * 0.8) * (1 + (days - d) / (days * 2)));
    for (let i = 0; i < count; i++) {
      const [country, flag] = pick(countries);
      const at = new Date(Date.now() - d * 86400000 + Math.random() * 86400000 * 0.9);
      rows.push({
        site_id: siteId,
        path: pick(paths),
        referrer: pick(referrers),
        country,
        country_flag: flag,
        device: pick(devices),
        browser: pick(browsers),
        session_id: `s_${d}_${Math.floor(i / 2)}_${Math.random().toString(36).slice(2, 8)}`,
        duration_seconds: Math.floor(20 + Math.random() * 260),
        is_bounce: Math.random() < 0.42,
        created_at: at.toISOString(),
      });
    }
  }

  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await supabase.from("page_views").insert(rows.slice(i, i + 500));
    if (error) throw error;
  }
  return rows.length;
};
