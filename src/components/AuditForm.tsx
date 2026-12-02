"use client";
import { SAMPLE } from "@/data/samples";

type Props = {
  sow: string; message: string; hourlyRate: number; loading: boolean;
  onChange: (v: { sow?: string; message?: string; hourlyRate?: number }) => void;
  onSubmit: () => void;
};

const field = "w-full rounded border border-line bg-white p-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-ink";

export default function AuditForm({ sow, message, hourlyRate, loading, onChange, onSubmit }: Props) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Contract and client message</h2>
        <button
          type="button"
          className="text-sm underline underline-offset-2 hover:text-inscope"
          onClick={() => onChange({ sow: SAMPLE.sow, message: SAMPLE.message, hourlyRate: SAMPLE.hourlyRate })}
        >
          Load sample
        </button>
      </div>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Statement of Work</span>
        <textarea className={`${field} h-56`} value={sow} onChange={(e) => onChange({ sow: e.target.value })} placeholder="Paste your SOW text" />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Client message (Slack, WhatsApp, or email)</span>
        <textarea className={`${field} h-40`} value={message} onChange={(e) => onChange({ message: e.target.value })} placeholder="Paste the raw message" />
      </label>
      <div className="flex items-end gap-4">
        <label className="block w-32">
          <span className="mb-1 block text-sm font-medium">Hourly rate ($)</span>
          <input type="number" min={0} className={field} value={hourlyRate} onChange={(e) => onChange({ hourlyRate: Number(e.target.value) || 0 })} />
        </label>
        <button
          type="button"
          onClick={onSubmit}
          disabled={loading}
          className="flex-1 rounded bg-ink px-4 py-3 text-sm font-medium text-white transition hover:bg-black disabled:opacity-50"
        >
          {loading ? "Auditing…" : "Audit this message"}
        </button>
      </div>
    </div>
  );
}
