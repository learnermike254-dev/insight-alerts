import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BarChart3, Check, CheckCircle2, Copy, FileJson, Loader2, Search, ShieldCheck, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { categoryNames, normalizeInsights, parseAuditReport, type AuditInsights } from "@/lib/audit";
import { toast } from "sonner";

function CodeFix({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);
  return <div className="mt-3 border border-border rounded-md overflow-hidden">
    <div className="flex items-center justify-between bg-secondary px-3 py-1"><span className="text-xs font-mono text-muted-foreground">{language || "Code"}</span><Button variant="ghost" size="icon" aria-label="Copy fix" title="Copy fix" onClick={async () => { try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { toast.error("Unable to copy. Select the code and copy it manually."); } }}>{copied ? <Check /> : <Copy />}</Button></div>
    <pre className="p-4 overflow-x-auto text-xs leading-relaxed bg-muted"><code>{code}</code></pre>
  </div>;
}

export default function AuditsPage() {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AuditInsights | null>(null);
  const [category, setCategory] = useState<string>("SEO");
  const fileInput = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);
  const analyze = async () => {
    setError("");
    let report: Record<string, unknown>;
    try { report = parseAuditReport(text); } catch (e) { setError(e instanceof Error ? e.message : "Invalid report."); return; }
    const id = ++requestId.current;
    setLoading(true);
    try {
      const { data, error: failure } = await supabase.functions.invoke("audit-insights", { body: { report } });
      if (id !== requestId.current) return;
      if (failure) {
        let message = "We couldn’t analyze this report. Please try again later.";
        if (failure.context instanceof Response) { const body = await failure.context.json().catch(() => null); if (body?.error) message = body.error; }
        throw new Error(message);
      }
      const insights = normalizeInsights(data);
      setResult(insights);
      setCategory(insights.categories[0]?.name ?? "SEO");
    } catch (e) { if (id === requestId.current) setError(e instanceof Error ? e.message : "Analysis unavailable."); }
    finally { if (id === requestId.current) setLoading(false); }
  };
  return <div className="min-h-screen bg-background">
    <nav className="border-b border-border/50 bg-background/80 backdrop-blur-xl"><div className="container px-4 sm:px-6 h-14 flex items-center justify-between gap-3"><Link to="/dashboard" className="flex items-center gap-2 font-bold"><BarChart3 className="w-5 h-5 text-primary" />WebChaser</Link><Button variant="ghost" size="sm" asChild><Link to="/dashboard"><ArrowLeft />Analytics</Link></Button></div></nav>
    <main className="container max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8"><div><p className="text-primary text-xs font-mono uppercase mb-2">Website health</p><h1 className="text-3xl font-bold">Audit insights</h1><p className="text-sm text-muted-foreground mt-2">SEO · Accessibility · Performance · Security</p></div>{result && <Button variant="outline" onClick={() => { setResult(null); setError(""); }}>New report<FileJson /></Button>}</div>
      {!result ? <section className="border-t border-border pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4"><label htmlFor="audit-json" className="text-sm font-semibold">Audit report JSON</label><Button variant="outline" size="sm" disabled={loading} onClick={() => fileInput.current?.click()}><Upload />Upload JSON</Button></div>
        <input ref={fileInput} className="hidden" type="file" accept=".json,application/json" aria-label="Upload audit report" onChange={async event => { const file = event.target.files?.[0]; if (!file) return; try { if (file.size > 100_000) throw new Error("The report is too large. Upload a summary under 100 KB."); const contents = await file.text(); parseAuditReport(contents); setText(contents); setFileName(file.name); setError(""); } catch (e) { setError(e instanceof Error ? e.message : "Unable to read report."); } event.target.value = ""; }} />
        {fileName && <p className="text-xs text-primary flex items-center gap-2 mb-3"><FileJson className="w-4 h-4" />{fileName}</p>}
        <Textarea id="audit-json" value={text} disabled={loading} onChange={e => { setText(e.target.value); setFileName(""); }} placeholder={'{\n  "seo": { "score": 92, "issues": [] },\n  "accessibility": { "score": 100, "issues": [] }\n}'} className="min-h-[280px] font-mono text-xs leading-6 bg-card rounded-md" />
        {error && <p role="alert" className="text-sm text-destructive mt-4 break-words">{error}</p>}
        <div className="flex flex-wrap items-center gap-3 mt-4"><Button disabled={loading || !text.trim()} onClick={analyze}>{loading ? <Loader2 className="animate-spin" /> : <Search />}{loading ? "Analyzing report…" : "Analyze report"}</Button>{loading && <Button variant="ghost" onClick={() => { ++requestId.current; setLoading(false); setError("Analysis dismissed. The request may still finish; your report is preserved."); }}><X />Dismiss</Button>}<span className="text-xs text-muted-foreground">Imported report · Not a live scan</span></div>
      </section> : <>
        <section className="border-y border-border py-6 mb-7"><div className="flex gap-3"><CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-1" /><div><h2 className="font-semibold mb-2">The big picture</h2><p className="text-sm text-muted-foreground leading-relaxed">{result.summary}</p><ul className="mt-3 space-y-2">{result.strengths.map((strength, i) => <li key={i} className="text-sm flex gap-2"><Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />{strength}</li>)}</ul></div></div></section>
        <Tabs value={category} onValueChange={setCategory}>
          <TabsList className="grid grid-cols-2 sm:grid-cols-4 h-auto gap-1 w-full bg-transparent p-0 mb-7">{categoryNames.map(name => { const item = result.categories.find(c => c.name === name); return <TabsTrigger key={name} value={name} disabled={!item} className="flex flex-col gap-2 py-4 border border-border rounded-md data-[state=active]:border-primary data-[state=active]:bg-primary/10"><span className="text-xs">{name}</span><span className="text-2xl font-bold">{item?.score ?? "—"}<span className="text-xs text-muted-foreground font-normal">{item?.score != null ? "/100" : ""}</span></span></TabsTrigger>; })}</TabsList>
          {result.categories.map(item => <TabsContent key={item.name} value={item.name}>
            <div className="flex flex-wrap justify-between gap-2 mb-5"><h2 className="font-semibold">{item.name}</h2><span className="text-xs text-muted-foreground">{item.issues.length} findings</span></div>
            {item.acknowledgment && <p className="text-sm text-primary flex gap-2 mb-5"><ShieldCheck className="w-4 h-4 shrink-0" />{item.acknowledgment}</p>}
            <div className="space-y-4">{item.issues.map((issue, i) => <article key={i} className="glass rounded-md p-4 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3 mb-5"><h3 className="font-semibold">{issue.title}</h3><span className={`text-xs uppercase font-mono ${issue.severity === "critical" ? "text-destructive" : "text-muted-foreground"}`}>{issue.severity}</span></div><dl className="space-y-4 text-sm"><div><dt className="font-semibold mb-1">🔍 Context</dt><dd className="text-muted-foreground leading-relaxed break-words">{issue.context}</dd></div><div><dt className="font-semibold mb-1">💥 Impact</dt><dd className="text-muted-foreground leading-relaxed break-words">{issue.impact}</dd></div><div><dt className="font-semibold mb-1">🛠️ Resolution</dt><dd className="text-muted-foreground leading-relaxed break-words">{issue.resolution}</dd></div></dl>{issue.code && <CodeFix code={issue.code} language={issue.language} />}</article>)}</div>
          </TabsContent>)}
        </Tabs>
        <p className="text-xs text-muted-foreground mt-8">Based on your imported report. Suggested fixes have not been applied to your website.</p>
      </>}
    </main>
  </div>;
}