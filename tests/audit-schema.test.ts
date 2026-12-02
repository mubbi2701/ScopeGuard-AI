import { describe, it, expect } from "vitest";
import { AuditResultSchema, AuditInputSchema, summarize } from "../src/lib/schemas";

const item = (status: "in_scope" | "out_of_scope" | "ambiguous", hours: number) => ({
  request: "x", status, sow_clause: "q", reasoning: "r", estimated_hours: hours,
  jira: { title: "t", user_story: "s", acceptance_criteria: ["a"] },
});

describe("summarize", () => {
  it("bills only out-of-scope hours at the hourly rate", () => {
    const result = { requests: [item("out_of_scope", 4), item("out_of_scope", 2), item("in_scope", 9), item("ambiguous", 3)], change_order_email: { subject: "s", body: "b" } };
    const s = summarize(result, 100);
    expect(s.recoverable).toBe(600);
    expect(s.atRisk).toBe(300);
    expect(s.counts).toEqual({ in_scope: 1, out_of_scope: 2, ambiguous: 1 });
  });
  it("handles zero requests", () => {
    expect(summarize({ requests: [], change_order_email: { subject: "", body: "" } }, 50).recoverable).toBe(0);
  });
});

describe("schemas", () => {
  it("rejects an unknown status", () => {
    expect(AuditResultSchema.safeParse({ requests: [{ ...item("in_scope", 1), status: "maybe" }], change_order_email: { subject: "s", body: "b" } }).success).toBe(false);
  });
  it("rejects negative hours", () => {
    expect(AuditResultSchema.safeParse({ requests: [item("in_scope", -1)], change_order_email: { subject: "s", body: "b" } }).success).toBe(false);
  });
  it("rejects a too-short SOW", () => {
    expect(AuditInputSchema.safeParse({ sow: "short", message: "hello there", hourlyRate: 50 }).success).toBe(false);
  });
});
