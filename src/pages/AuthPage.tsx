import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { BarChart3, Loader2, Mail, Lock, User as UserIcon, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/useAuth";
import { getPlan, parsePlan, formatKes } from "@/lib/plans";

const schema = z.object({
  fullName: z.string().trim().max(100, "Name must be under 100 characters").optional(),
  email: z.string().trim().email("Enter a valid email address").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(72),
});

const GoogleIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.4a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.8z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.9-3a7.2 7.2 0 0 1-10.7-3.8h-4v3.1A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.3 14.2a7.1 7.1 0 0 1 0-4.5v-3.1h-4a12 12 0 0 0 0 10.7l4-3.1z" />
    <path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5A12 12 0 0 0 1.3 6.6l4 3.1A7.2 7.2 0 0 1 12 4.8z" />
  </svg>
);

const AuthPage = ({ mode }: { mode: "login" | "signup" }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const params = new URLSearchParams(location.search);
  const chosenPlan = getPlan(parsePlan(params.get("plan") ?? localStorage.getItem("wc_plan")));
  const planRedirect = chosenPlan.name !== "Free" ? `/billing?plan=${chosenPlan.name}` : null;
  const from = planRedirect ?? (location.state as { from?: string } | null)?.from ?? "/dashboard";

  useEffect(() => {
    if (params.get("plan")) localStorage.setItem("wc_plan", chosenPlan.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!authLoading && user) {
      localStorage.removeItem("wc_plan");
      navigate(from, { replace: true });
    }
  }, [user, authLoading, from, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ fullName, email, password });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            emailRedirectTo: window.location.origin + (planRedirect ?? "/dashboard"),
            data: { full_name: parsed.data.fullName || parsed.data.email.split("@")[0], selected_plan: chosenPlan.name },
          },
        });
        if (error) throw error;
        if (!data.session) {
          setEmailSent(true);
          toast.success("Check your email to confirm your account.");
        } else {
          toast.success("Welcome to WebChaser analytics!");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });
        if (error) throw error;
        toast.success("Welcome back!");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      toast.error(
        message.includes("Invalid login credentials")
          ? "Wrong email or password."
          : message.includes("already registered")
            ? "That email already has an account — try logging in."
            : message,
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        toast.error(result.error.message ?? "Google sign-in failed.");
        setGoogleLoading(false);
        return;
      }
      if (result.redirected) return;
      navigate(from, { replace: true });
    } catch {
      toast.error("Google sign-in failed. Please try again.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="absolute inset-0 grid-pattern opacity-30 pointer-events-none" />
      <div className="absolute inset-0 hero-gradient pointer-events-none" />

      <header className="relative z-10 container px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold">
          <BarChart3 className="w-5 h-5 text-primary" />
          <span className="hidden sm:inline">WebChaser analytics</span>
          <span className="sm:hidden">WebChaser</span>
        </Link>
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </Link>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="glass rounded-2xl p-6 sm:p-8 w-full max-w-md"
        >
          <h1 className="text-2xl font-bold mb-1">
            {mode === "signup" ? "Create your account" : "Sign in"}
          </h1>
          {mode === "signup" && (
            <div className="mb-4 flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm">
              <span>
                Plan: <span className="font-semibold text-primary">{chosenPlan.name}</span>{" "}
                <span className="text-muted-foreground">· {formatKes(chosenPlan.priceKes)}/mo</span>
              </span>
              <Link to="/#pricing" className="text-xs text-muted-foreground hover:text-foreground">Change</Link>
            </div>
          )}
          <p className="text-sm text-muted-foreground mb-6">
            {mode === "signup"
              ? "Start tracking your websites in minutes."
              : "Welcome back to WebChaser analytics."}
          </p>

          {emailSent ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm">
                We sent a confirmation link to <span className="font-medium">{email}</span>. Click it to
                activate your account, then sign in.
              </div>
              <Button className="w-full" onClick={() => navigate("/login")}>Go to sign in</Button>
            </div>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                className="w-full gap-2 font-medium"
                onClick={handleGoogle}
                disabled={googleLoading}
              >
                {googleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <GoogleIcon />}
                {mode === "signup" ? "Sign up with Google" : "Sign in with Google"}
              </Button>

              <div className="flex items-center gap-3 my-5">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs text-muted-foreground">or with email</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === "signup" && (
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full name</Label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="fullName"
                        className="pl-9"
                        placeholder="Jane Wanjiru"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        maxLength={100}
                        autoComplete="name"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      className="pl-9"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      maxLength={255}
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      className="pl-9"
                      placeholder="At least 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      maxLength={72}
                      autoComplete={mode === "signup" ? "new-password" : "current-password"}
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full font-semibold" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  {mode === "signup" ? "Create account" : "Sign in"}
                </Button>
              </form>

              <p className="text-sm text-muted-foreground text-center mt-6">
                {mode === "signup" ? (
                  <>
                    Already have an account?{" "}
                    <Link to="/login" className="text-primary hover:underline font-medium">Sign in</Link>
                  </>
                ) : (
                  <>
                    New here?{" "}
                    <Link to="/signup" className="text-primary hover:underline font-medium">Create an account</Link>
                  </>
                )}
              </p>
            </>
          )}
        </motion.div>
      </main>
    </div>
  );
};

export default AuthPage;
