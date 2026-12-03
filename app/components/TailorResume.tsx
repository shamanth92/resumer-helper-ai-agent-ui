"use client";
import { useState } from "react";
import { Box, Typography, Button, Link } from "@mui/material";
import { SuccessAnimation } from "./successAnimation";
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
    <>
      <Box className="flex items-center justify-center w-screen mt-10 mb-10">
        <Box className="w-[800px]">
          <Box className="mb-6 flex flex-col gap-2 items-center">
            <SuccessAnimation />
            <Typography variant="h5" fontWeight="bold">
              Resume Tailored Successfully!
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Review the improvements and download your optimized resume
            </Typography>
          </Box>

          <Box className="flex gap-2 justify-center items-center h-full mb-4">
            <Typography variant="subtitle1" fontWeight="bold" className="mb-3">
              Job Selected:
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {`${agentData?.selectedJob ? agentData.selectedJob.job_title : "N/A"} at ${agentData?.selectedJob ? agentData.selectedJob.employer_name : "N/A"}, ${
                agentData?.selectedJob
                  ? agentData.selectedJob.job_location
                  : "N/A"
              }`}
            </Typography>
          </Box>

          {applyLink && (
            <Box className="flex gap-2 justify-center items-center mb-4">
              <Typography variant="subtitle1" fontWeight="bold">
                Job Link:
              </Typography>
              <Link href={applyLink} target="_blank" rel="noopener noreferrer" variant="body2">
                View job posting
              </Link>
            </Box>
          )}

          <Box className="flex gap-4 mb-6">
            {/* Gaps Card */}
            <Box className="flex-1">
              <Typography
                variant="subtitle1"
                fontWeight="bold"
                className="mb-3"
              >
                Gap Analysis
              </Typography>
              <Box
                className="border border-gray-300 rounded-lg p-4 bg-gray-50"
                sx={{ minHeight: "400px" }}
              >
                {agentData?.gapAnalysis?.matchingSkills &&
                  agentData.gapAnalysis.matchingSkills.length > 0 && (
                    <Box className="mb-4">
                      <Typography
                        variant="body2"
                        fontWeight="600"
                        className="mb-2"
                      >
                        Matching Skills
                      </Typography>
                      <Box
                        component="ul"
                        className="pl-5 space-y-1"
                        sx={{ listStyleType: "disc" }}
                      >
                        {agentData.gapAnalysis.matchingSkills.map(
                          (skill: string, index: number) => (
                            <li key={index}>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                {skill}
                              </Typography>
                            </li>
                          ),
                        )}
                      </Box>
                    </Box>
                  )}

                {agentData?.gapAnalysis?.missingSkills &&
                  agentData.gapAnalysis.missingSkills.length > 0 && (
                    <Box className="mb-4">
                      <Typography
                        variant="body2"
                        fontWeight="600"
                        className="mb-2"
                      >
                        Missing Skills
                      </Typography>
                      <Box
                        component="ul"
                        className="pl-5 space-y-1"
                        sx={{ listStyleType: "disc" }}
                      >
                        {agentData.gapAnalysis.missingSkills.map(
                          (skill: string, index: number) => (
                            <li key={index}>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                {skill}
                              </Typography>
                            </li>
                          ),
                        )}
                      </Box>
                    </Box>
                  )}

                {agentData?.gapAnalysis?.keywordsToAdd &&
                  agentData.gapAnalysis.keywordsToAdd.length > 0 && (
                    <Box className="mb-4">
                      <Typography
                        variant="body2"
                        fontWeight="600"
                        className="mb-2"
                      >
                        Keywords to Add
                      </Typography>
                      <Box
                        component="ul"
                        className="pl-5 space-y-1"
                        sx={{ listStyleType: "disc" }}
                      >
                        {agentData.gapAnalysis.keywordsToAdd.map(
                          (keyword: string, index: number) => (
                            <li key={index}>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                {keyword}
                              </Typography>
                            </li>
                          ),
                        )}
                      </Box>
                    </Box>
                  )}

                {agentData?.gapAnalysis?.experienceAlignment && (
                  <Box>
                    <Typography
                      variant="body2"
                      fontWeight="600"
                      className="mb-2"
                    >
                      Experience Alignment
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {agentData.gapAnalysis.experienceAlignment}
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>
          </Box>

          <Box className="flex flex-col items-center gap-2">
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
        </Box>
      </Box>
      {/* )} */}
    </>
  );
};
