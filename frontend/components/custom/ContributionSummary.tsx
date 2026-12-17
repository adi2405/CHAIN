"use client";

import { ContributionSummary as ContributionSummaryType } from "@/lib/types";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

interface Props {
  summaries: ContributionSummaryType[];
}

export default function ContributionSummary({ summaries }: Props) {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      {summaries.map((item, idx) => {
        const hasRisk =
          item.unsupported_count > 0 ||
          item.gap_count > 0 ||
          item.circular_count > 0 ||
          item.partially_supported_count > 0;

        return (
          <div
            key={item.id}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                {hasRisk ? (
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                )}
                Contribution {idx + 1}
              </span>
              <div className="flex flex-wrap gap-1.5 text-xs font-medium">
                {item.unsupported_count > 0 && (
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-red-700">
                    {item.unsupported_count} Unsupported
                  </span>
                )}
                {item.gap_count > 0 && (
                  <span className="rounded-full bg-rose-100 px-2 py-0.5 text-rose-700">
                    {item.gap_count} Gap
                  </span>
                )}
                {item.partially_supported_count > 0 && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-800">
                    {item.partially_supported_count} Partial
                  </span>
                )}
                {item.supported_count > 0 && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-700">
                    {item.supported_count} Supported
                  </span>
                )}
              </div>
            </div>
            <p className="mt-2 text-sm font-medium text-slate-900">
              {item.summary_line}
            </p>
            <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">
              {item.contribution_text}
            </p>
          </div>
        );
      })}
    </section>
  );
}
