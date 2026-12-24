import { z } from "zod";
import { omitPerfectCategoryIssues } from "../../supabase/functions/_shared/audit-rules";

export const categoryNames = ["SEO", "Accessibility", "Performance", "Security"] as const;
export const insightsSchema = z.object({
  summary: z.string(), strengths: z.array(z.string()),
  categories: z.array(z.object({
    name: z.enum(categoryNames), score: z.number().min(0).max(100).nullable(), acknowledgment: z.string(),
    issues: z.array(z.object({ title: z.string(), severity: z.enum(["critical", "warning", "info"]), context: z.string(), impact: z.string(), resolution: z.string(), code: z.string(), language: z.string() })),
  })),
});
export type AuditInsights = z.infer<typeof insightsSchema>;

export function normalizeInsights(value: unknown): AuditInsights {
  const insights = insightsSchema.parse(value);
  return { ...insights, categories: omitPerfectCategoryIssues(insights.categories) };
}

export function parseAuditReport(text: string): Record<string, unknown> {
  if (new TextEncoder().encode(text).length > 100_000) throw new Error("The report is too large. Upload a summary under 100 KB.");
  let value: unknown;
  try { value = JSON.parse(text); } catch { throw new Error("This is not valid JSON. Check your report and try again."); }
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Upload a JSON object containing website audit results.");
  const payload = value as Record<string, unknown>;
  if (!Object.keys(payload).length) throw new Error("The report is empty.");
  if (!Object.keys(payload).some(k => ["categories", "audits", "seo", "accessibility", "performance", "security"].includes(k.toLowerCase()))) throw new Error("The report must include SEO, accessibility, performance, or security audit results.");
  return payload;
}