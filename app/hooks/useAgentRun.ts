"use client";
import { useEffect, useState } from "react";
import type { AgentStatusResponse } from "../types/agent";

const POLL_INTERVAL_MS = 3000;
const REQUEST_TIMEOUT_MS = 15_000;
const MAX_CONSECUTIVE_FAILURES = 5;

// Polling stops once the run needs the user or is over. A page that needs to keep
// watching (e.g. after a job is chosen) mounts its own hook, which starts fresh.
const STOP_STATUSES = new Set(["waiting_for_input", "completed", "failed"]);

export type AgentRunError = "not_found" | "unreachable";

/**
 * Polls the status of one agent run until it pauses for input, completes or fails.
 * One request at a time, stops on unmount, and gives up after repeated network failures.
 */
export const useAgentRun = (threadId: string) => {
  const [run, setRun] = useState<AgentStatusResponse | null>(null);
  const [error, setError] = useState<AgentRunError | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let failures = 0;

    const poll = async () => {
      try {
        const response = await fetch(`/api/agent?threadId=${encodeURIComponent(threadId)}`, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
          cache: "no-store",
        });
        if (response.status === 404) {
          setError("not_found");
          return;
        }
        if (!response.ok) {
          throw new Error(`Status request failed: ${response.status}`);
        }

        const body = (await response.json()) as AgentStatusResponse;
        failures = 0;
        setError(null);
        setRun(body);
        if (STOP_STATUSES.has(body.status)) {
          return;
        }
      } catch {
        if (controller.signal.aborted) {
          return;
        }
        failures += 1;
        if (failures >= MAX_CONSECUTIVE_FAILURES) {
          setError("unreachable");
          return;
        }
      }
      timer = setTimeout(poll, POLL_INTERVAL_MS);
    };

    poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [threadId]);

  return { run, error };
};
