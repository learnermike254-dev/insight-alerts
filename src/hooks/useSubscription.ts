import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { parsePlan, type PlanName } from "@/lib/plans";

export const useSubscription = () => {
  const { user } = useAuth();
  const [plan, setPlan] = useState<PlanName>("Free");
  const [pendingPlan, setPendingPlan] = useState<PlanName | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [{ data: sub }, { data: pay }] = await Promise.all([
      supabase.from("subscriptions").select("plan, status").eq("user_id", user.id).eq("status", "active").order("created_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("payments").select("plan").eq("user_id", user.id).eq("status", "pending").order("created_at", { ascending: false }).limit(1).maybeSingle(),
    ]);
    setPlan(parsePlan(sub?.plan));
    setPendingPlan(pay ? parsePlan(pay.plan) : null);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  return { plan, pendingPlan, loading, reload: load };
};
