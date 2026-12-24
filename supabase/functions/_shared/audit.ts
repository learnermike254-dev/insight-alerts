import { z } from "npm:zod@3.25.76";
import { omitPerfectCategoryIssues } from "./audit-rules.ts";

export const categoryNames = ["SEO", "Accessibility", "Performance", "Security"] as const;
export const insightsSchema = z.object({
  summary: z.string(),
  strengths: z.array(z.string()),
  categories: z.array(z.object({
    name: z.enum(categoryNames),
    score: z.number().min(0).max(100).nullable(),
    acknowledgment: z.string(),
    issues: z.array(z.object({
      title: z.string(), severity: z.enum(["critical", "warning", "info"]),
      context: z.string(), impact: z.string(), resolution: z.string(),
      code: z.string(), language: z.string(),
    })),
  })),
});

export function validateAuditPayload(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Upload a JSON object containing website audit results.");
  const payload = value as Record<string, unknown>;
  if (!Object.keys(payload).length) throw new Error("The report is empty.");
  if (new TextEncoder().encode(JSON.stringify(payload)).length > 100_000) throw new Error("The report is too large. Upload a summary under 100 KB.");
  const keys = Object.keys(payload).map(k => k.toLowerCase());
  if (!keys.some(k => ["categories", "audits", "seo", "accessibility", "performance", "security"].includes(k))) throw new Error("The report must include SEO, accessibility, performance, or security audit results.");
  return payload;
}

export function normalizeInsights(value: unknown) {
  const insights = insightsSchema.parse(value);
  return { ...insights, categories: omitPerfectCategoryIssues(insights.categories) };
}