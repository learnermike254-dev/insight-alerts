export type PlanName = "Free" | "Pro" | "Business";

export interface Plan {
  name: PlanName;
  priceKes: number;
  maxSites: number | null; // null = unlimited
  retentionDays: number;
  features: string[];
  popular?: boolean;
}

export const PLANS: Plan[] = [
  { name: "Free", priceKes: 0, maxSites: 1, retentionDays: 7, features: ["1 website", "7 days retention", "5K pageviews/mo", "Basic dashboard"] },
  { name: "Pro", priceKes: 1200, maxSites: 10, retentionDays: 90, popular: true, features: ["10 websites", "90 days retention", "100K pageviews/mo", "WhatsApp alerts", "CSV exports"] },
  { name: "Business", priceKes: 3900, maxSites: null, retentionDays: 365, features: ["Unlimited websites", "1 year retention", "Unlimited pageviews", "Real-time alerts", "API access", "Priority support"] },
];

export const MPESA_NUMBER = "0790417126";

export const parsePlan = (value: string | null | undefined): PlanName => {
  const match = PLANS.find((p) => p.name.toLowerCase() === (value ?? "").toLowerCase());
  return match ? match.name : "Free";
};

export const getPlan = (name: string | null | undefined): Plan => PLANS.find((p) => p.name === parsePlan(name))!;

export const canAddSite = (plan: string | null | undefined, currentSites: number) => {
  const { maxSites } = getPlan(plan);
  return maxSites === null || currentSites < maxSites;
};

export const formatKes = (amount: number) => (amount === 0 ? "KES 0" : `KES ${amount.toLocaleString("en-US")}`);
