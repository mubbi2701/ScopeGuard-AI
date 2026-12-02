import { z } from "zod";

export const StatusSchema = z.enum(["in_scope", "out_of_scope", "ambiguous"]);

export const RequestItemSchema = z.object({
  request: z.string().describe("One distinct technical ask, rewritten neutrally"),
  status: StatusSchema,
  sow_clause: z.string().describe("Exact quote from the SOW that decides this, or 'No matching clause'"),
  reasoning: z.string().describe("One or two sentences explaining the classification"),
  estimated_hours: z.number().min(0).describe("Engineering hours to deliver this request"),
  jira: z.object({
    title: z.string(),
    user_story: z.string(),
    acceptance_criteria: z.array(z.string()).min(1),
  }),
});

export const AuditResultSchema = z.object({
  requests: z.array(RequestItemSchema),
  change_order_email: z.object({ subject: z.string(), body: z.string() }),
});

export const AuditInputSchema = z.object({
  sow: z.string().min(50, "Paste the SOW text (at least a few sentences)").max(60000),
  message: z.string().min(5, "Paste the client message").max(20000),
  hourlyRate: z.number().min(0).max(10000),
});

export type AuditResult = z.infer<typeof AuditResultSchema>;
export type RequestItem = z.infer<typeof RequestItemSchema>;

export function summarize(result: AuditResult, hourlyRate: number) {
  const sum = (s: RequestItem["status"]) =>
    result.requests.filter((r) => r.status === s).reduce((t, r) => t + r.estimated_hours, 0);
  const outHours = sum("out_of_scope");
  const ambiguousHours = sum("ambiguous");
  return {
    outOfScopeHours: outHours,
    ambiguousHours,
    recoverable: outHours * hourlyRate,
    atRisk: ambiguousHours * hourlyRate,
    counts: {
      in_scope: result.requests.filter((r) => r.status === "in_scope").length,
      out_of_scope: result.requests.filter((r) => r.status === "out_of_scope").length,
      ambiguous: result.requests.filter((r) => r.status === "ambiguous").length,
    },
  };
}
