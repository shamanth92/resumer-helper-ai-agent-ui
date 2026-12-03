"use client";
import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAgentRun } from "../../../hooks/useAgentRun";
import { TailorResume } from "../../../components/TailorResume";
import { ProgressView } from "../../../components/progressView";
import { RunError } from "../../../components/runError";
import { clearDraft } from "../../../lib/formDraft";

export default function ResultPage() {
  const { threadId } = useParams<{ threadId: string }>();
  const router = useRouter();
  const { run, error } = useAgentRun(threadId);
  const status = run?.status;

  // No job has been chosen yet, so there is nothing to show here
  useEffect(() => {
    if (status === "waiting_for_input") {
      router.replace(`/runs/${encodeURIComponent(threadId)}/matches`);
    }
  }, [status, threadId, router]);

  // The run is done, so the saved form contents are no longer needed
  useEffect(() => {
    if (status === "completed") clearDraft();
  }, [status]);

  if (error === "not_found") {
    return <RunError message="This run was not found. It may have expired." />;
  }
  if (error === "unreachable") {
    return <RunError message="Lost connection to the server. Please try again." />;
  }
  if (status === "failed") {
    return <RunError message="Failed to generate resume." detail={run?.error} />;
  }
  if (status === "completed") {
    return <TailorResume agentData={run?.data} threadId={threadId} />;
  }
  return <ProgressView status={status} />;
}
