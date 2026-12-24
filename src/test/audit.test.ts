import { describe, expect, it } from "vitest";
import { parseAuditReport, insightsSchema } from "@/lib/audit";
import { omitPerfectCategoryIssues } from "../../supabase/functions/_shared/audit-rules";

describe("audit reports", () => {
  it("perfect 100/100 categories have no issues", () => {
    expect(omitPerfectCategoryIssues([{ score: 100, issues: ["warning"] }])[0].issues).toEqual([]);
    expect(omitPerfectCategoryIssues([{ score: 99, issues: ["warning"] }])[0].issues).toEqual(["warning"]);
  });
  it("accepts Lighthouse categories", () => expect(parseAuditReport('{"categories":{"seo":{"score":0.92}}}')).toEqual({ categories: { seo: { score: 0.92 } } }));
  it("rejects missing audit evidence", () => expect(() => parseAuditReport('{"url":"https://example.com"}')).toThrow("must include"));
  it("rejects malformed JSON", () => expect(() => parseAuditReport("{broken")).toThrow("valid JSON"));
  it("rejects oversized input", () => expect(() => parseAuditReport(JSON.stringify({ seo: "x".repeat(100001) }))).toThrow("too large"));
  it("requires Context, Impact, and Resolution for each issue", () => expect(insightsSchema.safeParse({ summary: "Audit", strengths: [], categories: [{ name: "SEO", score: 90, acknowledgment: "", issues: [{ title: "Missing description", severity: "warning", code: "", language: "html" }] }] }).success).toBe(false));
  it("rejects invented scores beyond 100", () => expect(insightsSchema.safeParse({ summary: "Audit", strengths: [], categories: [{ name: "Security", score: 101, acknowledgment: "", issues: [] }] }).success).toBe(false));
});