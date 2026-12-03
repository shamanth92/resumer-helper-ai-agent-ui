"use client";
import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAgentRun } from "../../../hooks/useAgentRun";
import { JobMatches } from "../../../components/jobMatches";
import { ProgressView } from "../../../components/progressView";
import { RunError } from "../../../components/runError";

// Once a job has been chosen the run has moved past this step
const PAST_SELECTION = new Set(["gap_analysis", "tailoring_resume", "completed"]);

export default function MatchesPage() {
  const { threadId } = useParams<{ threadId: string }>();
  const router = useRouter();
  const { run, error } = useAgentRun(threadId);
  const status = run?.status;

  useEffect(() => {
    if (status && PAST_SELECTION.has(status)) {
      router.replace(`/runs/${encodeURIComponent(threadId)}/result`);
    }
  }, [status, threadId, router]);

  if (error === "not_found") {
    return <RunError message="This run was not found. It may have expired." />;
  }
  if (error === "unreachable") {
    return <RunError message="Lost connection to the server. Please try again." />;
  }
  if (status === "failed") {
    return (
      <RunError
        message="Something went wrong while finding jobs."
        detail={run?.error}
      />
    );
  }
  if (status === "waiting_for_input") {
    return <JobMatches rankedJobs={run?.data?.rankedJobs ?? []} threadId={threadId} />;
  }
  return <ProgressView status={status} />;
}
