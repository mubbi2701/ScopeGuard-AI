"use client";
import { useState } from "react";
import type { AuditResult, RequestItem } from "@/lib/schemas";

const STATUS: Record<RequestItem["status"], { label: string; cls: string; bar: string }> = {
  in_scope: { label: "In scope", cls: "bg-inscope/10 text-inscope", bar: "border-inscope" },
  out_of_scope: { label: "Out of scope", cls: "bg-outscope/10 text-outscope", bar: "border-outscope" },
  ambiguous: { label: "Ambiguous", cls: "bg-ambiguous/10 text-ambiguous", bar: "border-ambiguous" },
};

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="rounded border border-line bg-white px-3 py-1 text-xs font-medium hover:bg-mist"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      {done ? "Copied" : label}
    </button>
  );
}

const jiraMarkdown = (r: RequestItem) =>
  `## ${r.jira.title}\n\n${r.jira.user_story}\n\n**Acceptance criteria**\n${r.jira.acceptance_criteria.map((c) => `- ${c}`).join("\n")}\n\n**Estimate:** ${r.estimated_hours}h`;

function toCsv(result: AuditResult, rate: number) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = [["Request", "Status", "SOW clause", "Hours", "Cost"]];
  result.requests.forEach((r) =>
    rows.push([r.request, r.status, r.sow_clause, String(r.estimated_hours), String(r.estimated_hours * rate)]),
  );
  return rows.map((row) => row.map(esc).join(",")).join("\n");
}

export default function AuditResults({ result, hourlyRate }: { result: AuditResult; hourlyRate: number }) {
  const [tab, setTab] = useState<"matrix" | "jira" | "email">("matrix");
  const tabs = [
    ["matrix", "Scope matrix"],
    ["jira", "Jira tickets"],
    ["email", "Change order email"],
  ] as const;
  const email = `Subject: ${result.change_order_email.subject}\n\n${result.change_order_email.body}`;

  const download = () => {
    const url = URL.createObjectURL(new Blob([toCsv(result, hourlyRate)], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = "scope-audit.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div role="tablist" className="mb-4 flex items-center gap-1 border-b border-line">
        {tabs.map(([id, label]) => (
          <button
            key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${tab === id ? "border-ink" : "border-transparent text-ink/60 hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
        <button type="button" onClick={download} className="ml-auto pb-1 text-xs underline underline-offset-2">Export CSV</button>
      </div>

      {tab === "matrix" && (
        <ul className="space-y-3">
          {result.requests.map((r, i) => (
            <li key={i} className="rounded border border-line bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium">{r.request}</p>
                <span className={`shrink-0 rounded px-2 py-0.5 text-xs font-medium ${STATUS[r.status].cls}`}>{STATUS[r.status].label}</span>
              </div>
              <blockquote className={`my-3 border-l-4 ${STATUS[r.status].bar} bg-mist px-3 py-2 text-sm italic`}>{r.sow_clause}</blockquote>
              <p className="text-sm text-ink/80">{r.reasoning}</p>
              <p className="mt-2 text-xs text-ink/60">Estimate: {r.estimated_hours}h</p>
            </li>
          ))}
        </ul>
      )}

      {tab === "jira" && (
        <div className="space-y-3">
          {result.requests.map((r, i) => (
            <div key={i} className="rounded border border-line bg-white p-4">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-medium">{r.jira.title}</h3>
                <CopyButton text={jiraMarkdown(r)} label="Copy for Jira" />
              </div>
              <p className="text-sm">{r.jira.user_story}</p>
              <ul className="mt-2 list-disc pl-5 text-sm text-ink/80">
                {r.jira.acceptance_criteria.map((c, j) => <li key={j}>{c}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )}

      {tab === "email" && (
        <div className="rounded border border-line bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-medium">{result.change_order_email.subject}</h3>
            <CopyButton text={email} label="Copy email" />
          </div>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{result.change_order_email.body}</p>
        </div>
      )}
    </div>
  );
}
