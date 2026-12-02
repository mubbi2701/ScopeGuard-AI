"use client";
import { useState } from "react";
import AuditForm from "@/components/AuditForm";
import AuditResults from "@/components/AuditResults";
import CostSummary from "@/components/CostSummary";
import type { AuditResult } from "@/lib/schemas";

export default function Home() {
  const [form, setForm] = useState({ sow: "", message: "", hourlyRate: 75 });
  const [result, setResult] = useState<AuditResult | null>(null);
  const [rateUsed, setRateUsed] = useState(75);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      setResult(data); setRateUsed(form.hourlyRate);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold">ScopeGuard AI</h1>
        <p className="mt-1 max-w-xl text-ink/70">
          Paste a contract and a client message. See which asks are free, which are billable, and send the change order.
        </p>
      </header>
      <div className="grid gap-8 lg:grid-cols-2">
        <section><AuditForm {...form} loading={loading} onChange={(v) => setForm((f) => ({ ...f, ...v }))} onSubmit={run} /></section>
        <section className="space-y-4">
          {error && <p role="alert" className="rounded border border-outscope bg-outscope/10 p-3 text-sm text-outscope">{error}</p>}
          {!result && !error && (
            <p className="rounded border border-dashed border-line p-8 text-center text-sm text-ink/60">
              Your audit will appear here. Click “Load sample” to try it without typing.
            </p>
          )}
          {result && (<><CostSummary result={result} hourlyRate={rateUsed} /><AuditResults result={result} hourlyRate={rateUsed} /></>)}
        </section>
      </div>
    </main>
  );
}
