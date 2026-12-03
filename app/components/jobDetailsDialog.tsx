"use client"
import { Dialog, DialogContent, DialogActions, Box, Typography, Button, IconButton, Tabs, Tab } from "@mui/material"
import CloseIcon from '@mui/icons-material/Close';
import BusinessIcon from '@mui/icons-material/Business';
import { useState } from 'react';
import type { RankedJob } from "../types/agent";
import { EmployerLogo } from "./employerLogo";

interface JobDetailsDialogProps {
    open: boolean;
    onClose: () => void;
    job: RankedJob;
    userJobSelected: (threadId: string) => void;
    threadId: string;
    selectedJobIndex: number;
}

type TabKey = 'description' | 'responsibilities' | 'qualifications';

const HighlightList = ({ title, items }: { title: string; items: string[] }) => (
    <Box>
        <Typography variant="subtitle1" fontWeight="bold" className="mb-3">
            {title}
        </Typography>
        <Box component="ul" className="pl-5 space-y-2 mt-3" sx={{ listStyleType: 'disc' }}>
            {items.map((item, index) => (
                <li key={index}>
                    <Typography variant="body2" color="text.secondary">
                        {item}
                    </Typography>
                </li>
            ))}
        </Box>
    </Box>
);

export const JobDetailsDialog = ({ open, onClose, job, userJobSelected, threadId, selectedJobIndex }: JobDetailsDialogProps) => {
    const [selectedTab, setSelectedTab] = useState<TabKey>('description');
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    // JSearch often sends no highlights, so only offer tabs that have something to show
    const responsibilities = job.job_highlights?.Responsibilities ?? [];
    const qualifications = job.job_highlights?.Qualifications ?? [];
    const tabs: { key: TabKey; label: string }[] = [
        { key: 'description', label: 'Job Description' },
        ...(responsibilities.length > 0 ? [{ key: 'responsibilities' as const, label: 'Responsibilities' }] : []),
        ...(qualifications.length > 0 ? [{ key: 'qualifications' as const, label: 'Qualifications' }] : []),
    ];
    // The dialog is reused across jobs, so the remembered tab may not exist for this one
    const activeTab = tabs.some((tab) => tab.key === selectedTab) ? selectedTab : 'description';

    const handleTabChange = (event: React.SyntheticEvent, newValue: TabKey) => {
        setSelectedTab(newValue);
    };

    const tailorResume = async () => {
        setSubmitting(true)
        setErrorMessage('')
        try {
            const response = await fetch('/api/agent/select-job', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ selectedJobIndex, threadId }),
            });

            if (!response.ok) {
                throw new Error('Failed to process request');
            }

            // Only move on once the agent has accepted the choice
            onClose()
            userJobSelected(threadId)
        } catch {
            setErrorMessage('Could not start tailoring. Please try again.')
            setSubmitting(false)
        }
    }

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 2,
                    maxHeight: '80vh'
                }
            }}
        >
            <Box className="p-6">
                <Box className="flex items-start justify-between mb-4">
                    <Box className="flex items-start gap-3">
                        <EmployerLogo src={job.employer_logo} name={job.employer_name} />
                        <Box>
                            <Typography variant="h6" fontWeight="bold">
                                {job.job_title}
                            </Typography>
                            <Box className="flex items-center gap-2 mt-1">
                                <BusinessIcon fontSize="small" className="text-gray-600" />
                                <Typography variant="body2" color="text.secondary">
                                    {job.employer_name}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    • {job.job_location}
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                    <IconButton onClick={onClose} size="small">
                        <CloseIcon />
                    </IconButton>
                </Box>

                {/* A single "Job Description" tab would be pointless, so the bar only shows with 2+ tabs */}
                {tabs.length > 1 && (
                    <Tabs
                        value={activeTab}
                        onChange={handleTabChange}
                        sx={{
                            borderBottom: 1,
                            borderColor: 'divider',
                            mb: 3
                        }}
                    >
                        {tabs.map((tab) => (
                            <Tab key={tab.key} value={tab.key} label={tab.label} />
                        ))}
                    </Tabs>
                )}

                <DialogContent sx={{ p: 0, maxHeight: '400px', overflowY: 'auto' }}>
                    {activeTab === 'description' && (
                        <Box>
                            <Typography variant="subtitle1" fontWeight="bold" className="mb-2">
                                About the Role
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {job.job_description}
                            </Typography>
                        </Box>
                    )}

                    {activeTab === 'responsibilities' && (
                        <HighlightList title="Key Responsibilities" items={responsibilities} />
                    )}

                    {activeTab === 'qualifications' && (
                        <HighlightList title="Qualifications" items={qualifications} />
                    )}
                </DialogContent>

                {errorMessage && (
                    <Typography variant="body2" color="error" className="mt-3">
                        {errorMessage}
                    </Typography>
                )}

                <DialogActions sx={{ p: 0, mt: 4 }}>
                    <Button
                        onClick={onClose}
                        variant="outlined"
                        disabled={submitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        disabled={submitting}
                        onClick={tailorResume}
                    >
                        Choose This Job
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
};
