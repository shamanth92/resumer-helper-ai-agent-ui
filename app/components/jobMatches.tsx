"use client"
import { Box, Typography, Card, Button, Chip } from "@mui/material"
import { alpha } from "@mui/material/styles";
import BusinessIcon from '@mui/icons-material/Business';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import { JobDetailsDialog } from './jobDetailsDialog';
import { EmployerLogo } from './employerLogo';
import { useState } from 'react';
import { useRouter } from "next/navigation";
import type { RankedJob } from "../types/agent";

// The score is cosine similarity between embeddings, which typically falls between 0.3 and 0.6.
// It is not a probability, so it is shown as a relative level rather than a percentage.
const MATCH_LEVELS = [
    { min: 0.5, label: 'Strong match', tone: 'success' },
    { min: 0.4, label: 'Good match', tone: 'warning' },
    { min: 0, label: 'Possible match', tone: 'neutral' },
] as const;

const getMatchLevel = (similarity: number) =>
    MATCH_LEVELS.find((level) => similarity >= level.min) ?? MATCH_LEVELS[MATCH_LEVELS.length - 1];

export const JobMatches = ({ rankedJobs, threadId }: { rankedJobs: RankedJob[], threadId: string }) => {
    const router = useRouter();
    const [selectedJob, setSelectedJob] = useState<RankedJob | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [selectedJobIndex, setSelectedJobIndex] = useState<number>(0)

    const handleViewDetails = (job: RankedJob, index: number) => {
        setSelectedJob(job);
        setSelectedJobIndex(index + 1);
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
    };

    // The choice was accepted: tailoring runs on the result page, which shows its progress
    const moveToTailorResume = (threadId: string) => {
        router.push(`/runs/${encodeURIComponent(threadId)}/result`);
    }

    return (
        <Box className="flex items-center justify-center w-screen mt-10 mb-10">
            <Box className="w-[400px]">
                <Box className="mb-6">
                    <Typography variant="h5" fontWeight="bold">Top Job Matches</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Select a position to tailor your resume
                    </Typography>
                </Box>

                <Box className="flex flex-col gap-8">
                    {rankedJobs.map((job, i) => (
                        <Card key={job.job_id ?? i} className="p-4 shadow-md">
                            <Box className="flex flex-col gap-3">
                                <Box className="flex items-start gap-3">
                                    <EmployerLogo src={job.employer_logo} name={job.employer_name} />
                                    <Box className="flex-1">
                                        <Typography variant="h6" fontWeight="bold">
                                            {job.job_title}
                                        </Typography>
                                        <Box className="flex items-center gap-1 mt-1">
                                            <BusinessIcon fontSize="small" className="text-gray-600" />
                                            <Typography variant="body2" color="text.secondary">
                                                {job.employer_name}
                                            </Typography>
                                        </Box>
                                        <Box className="flex items-center gap-1 mt-1">
                                            <LocationOnIcon fontSize="small" className="text-gray-600" />
                                            <Typography variant="body2" color="text.secondary">
                                                {job.job_location} • {job.job_employment_types?.[0]}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Box>

                                <Box className="flex items-center justify-between mt-3">
                                    <Chip
                                        label={getMatchLevel(job.similarity).label}
                                        title={`Similarity score: ${job.similarity.toFixed(2)}`}
                                        size="medium"
                                        sx={(theme) => {
                                            const { tone } = getMatchLevel(job.similarity);
                                            const main = tone === 'neutral' ? theme.palette.grey[600] : theme.palette[tone].main;
                                            const dark = tone === 'neutral' ? theme.palette.grey[800] : theme.palette[tone].dark;
                                            return { backgroundColor: alpha(main, 0.15), color: dark, fontWeight: 'bold' };
                                        }}
                                    />
                                    <Button
                                        variant="contained"
                                        onClick={() => handleViewDetails(job, i)}
                                    >
                                        View Details
                                    </Button>
                                </Box>
                            </Box>
                        </Card>
                    ))}
                </Box>
            </Box>

            {selectedJob && (
                <JobDetailsDialog
                    open={dialogOpen}
                    onClose={handleCloseDialog}
                    job={selectedJob}
                    userJobSelected={moveToTailorResume}
                    threadId={threadId}
                    selectedJobIndex={selectedJobIndex}
                />
            )}
        </Box>
    );
};
