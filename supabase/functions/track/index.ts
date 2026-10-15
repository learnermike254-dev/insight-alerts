import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

// Cookieless tracker (<2KB). Session id lives in sessionStorage only.
const TRACKER = `(function(){var s=document.currentScript;if(!s)return;var k=s.getAttribute("data-site-key");if(!k)return;var e=s.src.split("?")[0];var sid;try{sid=sessionStorage.getItem("wc_sid");if(!sid){sid=Math.random().toString(36).slice(2)+Date.now().toString(36);sessionStorage.setItem("wc_sid",sid)}}catch(x){sid="anon-"+Date.now()}var cur=null,t0=0,n=0;function send(b){var d=JSON.stringify(b);if(navigator.sendBeacon){navigator.sendBeacon(e,new Blob([d],{type:"text/plain"}))}else{fetch(e,{method:"POST",body:d,keepalive:true})}}function leave(){if(!cur)return;send({t:"leave",k:k,id:cur,s:sid,d:Math.round((Date.now()-t0)/1000),b:n<=1});cur=null}function pv(){leave();n++;t0=Date.now();var r=document.referrer;fetch(e,{method:"POST",body:JSON.stringify({t:"pageview",k:k,s:sid,p:location.pathname,r:r&&r.indexOf(location.host)<0?r:"",w:screen.width}),keepalive:true}).then(function(x){return x.json()}).then(function(j){cur=j.id}).catch(function(){})}var ps=history.pushState;history.pushState=function(){ps.apply(this,arguments);pv()};addEventListener("popstate",pv);addEventListener("pagehide",leave);document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")leave()});window.webchaser={trackPageView:pv,track:function(name,meta){send({t:"event",k:k,s:sid,p:location.pathname,n:name,m:meta||{}})}};pv()})();`;

const Body = z.discriminatedUnion("t", [
  z.object({ t: z.literal("pageview"), k: z.string().max(64), s: z.string().max(64), p: z.string().max(500), r: z.string().max(500).optional(), w: z.number().optional() }),
  z.object({ t: z.literal("leave"), k: z.string().max(64), id: z.string().uuid(), s: z.string().max(64), d: z.number().min(0).max(86400), b: z.boolean() }),
  z.object({ t: z.literal("event"), k: z.string().max(64), s: z.string().max(64), p: z.string().max(500), n: z.string().min(1).max(100), m: z.record(z.unknown()).optional() }),
]);

const browserOf = (ua: string) =>
  /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Other";
const deviceOf = (ua: string, w?: number) =>
  /iPad|Tablet/i.test(ua) || (w && w >= 600 && w < 1024 && /Mobi|Android/i.test(ua)) ? "Tablet" : /Mobi|Android|iPhone/i.test(ua) ? "Mobile" : "Desktop";
const flagOf = (cc: string) =>
  /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 127397 + c.charCodeAt(0))) : "🌍";
const refHost = (r?: string) => {
  if (!r) return "Direct";
  try { return new URL(r).hostname.replace(/^www\./, ""); } catch { return "Direct"; }
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method === "GET") {
    return new Response(TRACKER, {
      headers: { ...corsHeaders, "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "public, max-age=3600" },
    });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let raw: unknown;
  try { raw = JSON.parse(await req.text()); } catch { return json({ error: "Invalid JSON" }, 400); }
  const parsed = Body.safeParse(raw);
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
  const b = parsed.data;

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: site } = await db.from("sites").select("id, status").eq("site_key", b.k).maybeSingle();
  if (!site || site.status !== "active") return json({ error: "Unknown site" }, 404);

  if (b.t === "pageview") {
    const ua = req.headers.get("user-agent") ?? "";
    if (/bot|crawl|spider|headless/i.test(ua)) return json({ ok: true, skipped: "bot" });
    const cc = (req.headers.get("cf-ipcountry") ?? req.headers.get("x-country") ?? "").toUpperCase();
    const country = /^[A-Z]{2}$/.test(cc) && cc !== "XX"
      ? (new Intl.DisplayNames(["en"], { type: "region" }).of(cc) ?? cc)
      : "Unknown";
    const { data, error } = await db.from("page_views").insert({
      site_id: site.id, path: b.p || "/", referrer: refHost(b.r), session_id: b.s,
      browser: browserOf(ua), device: deviceOf(ua, b.w), country, country_flag: flagOf(cc), is_bounce: true,
    }).select("id").single();
    if (error) return json({ error: error.message }, 500);
    return json({ ok: true, id: data.id });
  }

  if (b.t === "leave") {
    await db.from("page_views").update({ duration_seconds: Math.round(b.d), is_bounce: b.b })
      .eq("id", b.id).eq("site_id", site.id).eq("session_id", b.s);
    return json({ ok: true });
  }

  const { error } = await db.from("events").insert({ site_id: site.id, name: b.n, path: b.p, metadata: b.m ?? {} });
  if (error) return json({ error: error.message }, 500);
  return json({ ok: true });
});
