import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { canAddSite, getPlan } from "@/lib/plans";
import type { Site } from "@/hooks/useAnalytics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const TRACKER_URL = `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/functions/v1/track`;

export const snippetFor = (siteKey: string) =>
  `<script defer data-site-key="${siteKey}" src="${TRACKER_URL}"></script>`;

const schema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  domain: z.string().trim().toLowerCase()
    .transform((d) => d.replace(/^https?:\/\//, "").replace(/\/.*$/, ""))
    .pipe(z.string().regex(/^[a-z0-9.-]+\.[a-z]{2,}$/, "Enter a valid domain, e.g. example.com")),
});

const CodeBlock = ({ code }: { code: string }) => {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative">
      <pre className="rounded-lg bg-secondary p-3 pr-12 text-xs font-mono overflow-x-auto whitespace-pre-wrap break-all">{code}</pre>
      <Button size="icon" variant="ghost" className="absolute top-1.5 right-1.5 h-7 w-7" aria-label="Copy code"
        onClick={async () => { await navigator.clipboard.writeText(code); setCopied(true); toast.success("Copied"); setTimeout(() => setCopied(false), 1500); }}>
        {copied ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />}
      </Button>
    </div>
  );
};

export const InstallInstructions = ({ site }: { site: Site }) => {
  const tag = snippetFor(site.site_key);
  const php = `function webchaser_analytics() { ?>\n  ${tag}\n<?php }\nadd_action('wp_head', 'webchaser_analytics');`;
  const react = `// index.html <head>\n${tag}\n\n// Route changes are tracked automatically.\n// Custom events:\nwindow.webchaser?.track("signup", { plan: "pro" });`;
  return (
    <Tabs defaultValue="html">
      <TabsList className="grid grid-cols-3 w-full">
        <TabsTrigger value="html">HTML</TabsTrigger>
        <TabsTrigger value="react">React / SPA</TabsTrigger>
        <TabsTrigger value="wp">WordPress</TabsTrigger>
      </TabsList>
      <TabsContent value="html" className="space-y-3">
        <p className="text-sm text-muted-foreground">Paste this into the <code>&lt;head&gt;</code> of every page on <b>{site.domain}</b>.</p>
        <CodeBlock code={tag} />
      </TabsContent>
      <TabsContent value="react" className="space-y-3">
        <p className="text-sm text-muted-foreground">Add the tag to your app's <code>index.html</code> (or root layout). Page changes are detected automatically.</p>
        <CodeBlock code={react} />
      </TabsContent>
      <TabsContent value="wp" className="space-y-3">
        <ol className="text-sm text-muted-foreground list-decimal pl-5 space-y-1">
          <li>Install the free <b>WPCode</b> plugin (Plugins → Add New).</li>
          <li>Open Code Snippets → Header &amp; Footer.</li>
          <li>Paste the tag below into the <b>Header</b> box and save.</li>
        </ol>
        <CodeBlock code={tag} />
        <p className="text-xs text-muted-foreground">Prefer code? Add this to your child theme's <code>functions.php</code>:</p>
        <CodeBlock code={php} />
      </TabsContent>
      <p className="text-xs text-muted-foreground mt-3">Site key: <code className="font-mono">{site.site_key}</code> · No cookies are set. Visits appear on your dashboard live.</p>
    </Tabs>
  );
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan: string;
  siteCount: number;
  site?: Site | null; // when set, show instructions for an existing site
  onCreated: (site: Site) => void;
}

const ConnectSiteDialog = ({ open, onOpenChange, plan, siteCount, site, onCreated }: Props) => {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<Site | null>(null);
  const shown = site ?? created;
  const allowed = canAddSite(plan, siteCount);

  const close = (o: boolean) => { if (!o) { setCreated(null); setName(""); setDomain(""); } onOpenChange(o); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ name, domain });
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    if (!user) return;
    setSaving(true);
    const { data, error } = await supabase.from("sites")
      .insert({ user_id: user.id, name: parsed.data.name, domain: parsed.data.domain })
      .select("id, name, domain, site_key, status").single();
    setSaving(false);
    if (error) return toast.error(error.message);
    setCreated(data as Site);
    onCreated(data as Site);
    toast.success("Website added");
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{shown ? `Install on ${shown.name}` : "Connect a website"}</DialogTitle>
          <DialogDescription>{shown ? "Add one line of code and visits start showing up instantly." : "Add your site to get a tracking snippet."}</DialogDescription>
        </DialogHeader>
        {shown ? (
          <InstallInstructions site={shown} />
        ) : !allowed ? (
          <div className="space-y-3 text-sm">
            <p>Your {plan} plan allows {getPlan(plan).maxSites} website{getPlan(plan).maxSites === 1 ? "" : "s"}. Upgrade to add more.</p>
            <Button asChild className="w-full"><Link to="/billing">View plans</Link></Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="site-name">Name</Label>
              <Input id="site-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="My Blog" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="site-domain">Domain</Label>
              <Input id="site-domain" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="example.com" />
            </div>
            <Button type="submit" className="w-full" disabled={saving}>{saving ? "Adding…" : "Add website"}</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ConnectSiteDialog;
