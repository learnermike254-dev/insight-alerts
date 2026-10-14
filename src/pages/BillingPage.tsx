import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BarChart3, ArrowLeft, Check, Loader2, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { PLANS, MPESA_NUMBER, formatKes, getPlan, parsePlan } from "@/lib/plans";

const codeSchema = z.string().trim().regex(/^[A-Za-z0-9]{10}$/, "M-Pesa codes are 10 letters/numbers, e.g. SJK7H2LM9Q");

const BillingPage = () => {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const { plan, pendingPlan, reload } = useSubscription();
  const selected = getPlan(parsePlan(params.get("plan") ?? (plan === "Free" ? "Pro" : plan)));
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = codeSchema.safeParse(code);
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    if (!user) return;
    setSubmitting(true);
    const { error } = await supabase.from("payments").insert({
      user_id: user.id,
      plan: selected.name,
      amount_kes: selected.priceKes,
      mpesa_code: parsed.data.toUpperCase(),
      phone: phone.trim().slice(0, 20) || null,
    });
    setSubmitting(false);
    if (error) return toast.error("Could not submit payment. Please try again.");
    toast.success("Payment submitted — we'll activate your plan once it's confirmed.");
    setCode("");
    reload();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="container px-4 sm:px-6 h-16 flex items-center justify-between border-b border-border/50">
        <Link to="/" className="flex items-center gap-2 font-bold">
          <BarChart3 className="w-5 h-5 text-primary" /> WebChaser analytics
        </Link>
        <Link to="/dashboard" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
        </Link>
      </header>

      <main className="container px-4 sm:px-6 py-10 max-w-5xl">
        <h1 className="text-2xl font-bold">Plan & billing</h1>
        <p className="text-sm text-muted-foreground mt-1 mb-8">
          You're on the <span className="text-primary font-medium">{plan}</span> plan.
          {pendingPlan && <> Your {pendingPlan} payment is awaiting confirmation.</>}
        </p>

        <div className="grid md:grid-cols-3 gap-4 mb-10">
          {PLANS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => p.name !== "Free" && setParams({ plan: p.name })}
              className={`glass rounded-xl p-5 text-left transition ${selected.name === p.name && p.name !== "Free" ? "border-primary/60 glow" : ""} ${p.name === "Free" ? "cursor-default" : ""}`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">{p.name}</h3>
                {plan === p.name && <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary/15 text-primary">Current</span>}
              </div>
              <div className="text-2xl font-bold mb-3">{formatKes(p.priceKes)}<span className="text-sm text-muted-foreground font-normal">/mo</span></div>
              <ul className="space-y-1.5">
                {p.features.map((f) => (
                  <li key={f} className="text-xs text-muted-foreground flex gap-2"><Check className="w-3.5 h-3.5 text-primary shrink-0" />{f}</li>
                ))}
              </ul>
            </button>
          ))}
        </div>

        {plan !== selected.name && (
          <form onSubmit={submit} className="glass rounded-xl p-6 max-w-lg space-y-4">
            <h2 className="font-semibold flex items-center gap-2"><Smartphone className="w-4 h-4 text-primary" /> Upgrade to {selected.name} with M-Pesa</h2>
            <ol className="text-sm text-muted-foreground list-decimal pl-5 space-y-1">
              <li>Open M-Pesa → Lipa na M-Pesa → Pochi La Biashara</li>
              <li>Send <span className="text-foreground font-medium">{formatKes(selected.priceKes)}</span> to <span className="font-mono text-foreground">{MPESA_NUMBER}</span></li>
              <li>Enter the confirmation code from the SMS below</li>
            </ol>
            <div className="space-y-2">
              <Label htmlFor="code">M-Pesa confirmation code</Label>
              <Input id="code" className="font-mono uppercase" value={code} onChange={(e) => setCode(e.target.value)} maxLength={10} placeholder="SJK7H2LM9Q" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone used (optional)</Label>
              <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} placeholder="07XX XXX XXX" />
            </div>
            <Button type="submit" className="w-full font-semibold" disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />} Submit payment
            </Button>
          </form>
        )}
      </main>
    </div>
  );
};

export default BillingPage;
