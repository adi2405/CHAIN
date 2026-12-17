"use client";

import { useEffect, useState } from "react";
import { getJobStatus } from "@/lib/api";
import { JobStatusResponse } from "@/lib/types";

export function useJobPolling(
  initialJob: JobStatusResponse | null,
  onComplete: (paperId: string) => void
) {
  const [job, setJob] = useState<JobStatusResponse | null>(initialJob);
  const [pollError, setPollError] = useState<string | null>(null);

  useEffect(() => {
    setJob(initialJob);
    setPollError(null);
  }, [initialJob]);

  const jobId = job?.job_id ?? null;
  const jobStatus = job?.status ?? null;

  useEffect(() => {
    if (!jobId || jobStatus === "completed" || jobStatus === "failed") {
      return;
    }

    let cancelled = false;

    const timer = setInterval(async () => {
      try {
        const updated = await getJobStatus(jobId);
        if (cancelled) return;
        setJob(updated);

        if (updated.status === "completed") {
          clearInterval(timer);
          onComplete(updated.paper_id);
        } else if (updated.status === "failed") {
          clearInterval(timer);
          setPollError(updated.error ?? "Verification failed.");
        }
      } catch (err) {
        if (cancelled) return;
        clearInterval(timer);
        setPollError(
          err instanceof Error ? err.message : "Failed to poll job status."
        );
      }
    }, 650);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [jobId, jobStatus, onComplete]);

  return { job, pollError };
}
