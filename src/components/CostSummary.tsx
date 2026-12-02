import { summarize, type AuditResult } from "@/lib/schemas";

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function CostSummary({ result, hourlyRate }: { result: AuditResult; hourlyRate: number }) {
  const s = summarize(result, hourlyRate);
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded border border-line bg-line sm:grid-cols-4">
      <Kpi label="Billable now" value={usd(s.recoverable)} sub={`${s.outOfScopeHours}h out of scope`} tone="text-outscope" />
      <Kpi label="Needs a decision" value={usd(s.atRisk)} sub={`${s.ambiguousHours}h ambiguous`} tone="text-ambiguous" />
      <Kpi label="Covered by SOW" value={String(s.counts.in_scope)} sub="requests in scope" tone="text-inscope" />
      <Kpi label="Total requests" value={String(result.requests.length)} sub="found in message" tone="text-ink" />
    </div>
  );
}

function Kpi({ label, value, sub, tone }: { label: string; value: string; sub: string; tone: string }) {
  return (
    <div className="bg-white p-4">
      <div className="text-xs text-ink/60">{label}</div>
      <div className={`text-2xl font-semibold ${tone}`}>{value}</div>
      <div className="text-xs text-ink/60">{sub}</div>
    </div>
  );
}
