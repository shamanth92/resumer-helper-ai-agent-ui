"use client";
import { useState } from "react";
import { Box, Typography, Button, Link } from "@mui/material";
import { SuccessAnimation } from "./successAnimation";
import { GapAnalysis } from "./gapAnalysis";
import type { AgentRunData } from "../types/agent";

export const TailorResume = ({
  agentData,
  threadId,
}: {
  agentData?: AgentRunData;
  threadId: string;
}) => {
  // The link comes from job-board data, so only plain web links are shown
  const rawLink = agentData?.selectedJob?.job_apply_link;
  const applyLink = rawLink && /^https?:\/\//i.test(rawLink) ? rawLink : undefined;

  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  const handleDownloadResume = async () => {
    setDownloading(true);
    setDownloadError("");
    try {
      // Signed links expire, so ask for a fresh one each time instead of reusing an old one
      const response = await fetch(`/api/agent/download?threadId=${encodeURIComponent(threadId)}`);
      const body = await response.json().catch(() => null);
      if (!response.ok || !body?.url) {
        setDownloadError(body?.error ?? "Could not download the resume. Please try again.");
        return;
      }
      // The file is served as an attachment, so the page stays where it is
      window.location.assign(body.url);
    } catch {
      setDownloadError("Could not download the resume. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Box className="flex items-center justify-center w-full px-6 mt-10 mb-10">
      <Box className="w-full max-w-4xl">
        <Box className="mb-6 flex flex-col gap-2 items-center">
          <SuccessAnimation />
          <Typography variant="h5" fontWeight="bold">
            Resume Tailored Successfully!
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Review the improvements and download your optimized resume
          </Typography>
        </Box>

        <Box className="flex gap-2 justify-center items-center h-full mb-2">
          <Typography variant="subtitle1" fontWeight="bold">
            Job Selected:
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {`${agentData?.selectedJob ? agentData.selectedJob.job_title : "N/A"} at ${agentData?.selectedJob ? agentData.selectedJob.employer_name : "N/A"}, ${
              agentData?.selectedJob ? agentData.selectedJob.job_location : "N/A"
            }`}
          </Typography>
        </Box>

        {applyLink && (
          <Box className="flex gap-2 justify-center items-center mb-6">
            <Typography variant="subtitle1" fontWeight="bold">
              Job Link:
            </Typography>
            <Link href={applyLink} target="_blank" rel="noopener noreferrer" variant="body2">
              View job posting
            </Link>
          </Box>
        )}

        {/* The tailored resume is what people come for, so the download comes first */}
        <Box className="flex flex-col items-center gap-2 max-w-md mx-auto mb-8">
          <Button
            variant="contained"
            size="large"
            fullWidth
            disabled={downloading}
            onClick={handleDownloadResume}
          >
            Download New Resume
          </Button>
          {downloadError && (
            <Typography variant="body2" color="error" role="alert">
              {downloadError}
            </Typography>
          )}
        </Box>

        <GapAnalysis analysis={agentData?.gapAnalysis} />
      </Box>
    </Box>
  );
};
