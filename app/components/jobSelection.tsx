"use client";
import {
  Box,
  Typography,
  Card,
  TextField,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  FormHelperText,
  useTheme,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loadDraft, saveDraft } from "../lib/formDraft";
import { useForm, Controller } from "react-hook-form";
import { Watch } from "react-loader-spinner";
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

interface JobSelectionForm {
  resume: string;
  jobTitle: string;
  location: string;
  jobType: string;
}

// Matches the agent service's limit, so a too-long resume is caught here with a clear message
const MAX_RESUME_CHARS = 50_000;

const JOB_TYPES = [
  { value: "full-time", label: "Full-time" },
  { value: "remote", label: "Remote" },
  { value: "contract", label: "Contract" },
];

export const JobSelection = () => {
  const router = useRouter();
  const theme = useTheme();
  const [showProgress, setShowProgress] = useState(false);
  const [showErrorMessage, setShowErrorMessage] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<JobSelectionForm>({
    defaultValues: {
      resume: "",
      jobTitle: "",
      location: "",
      jobType: "",
    },
  });

  // After a failed run, "Try again" lands here: restore what was typed. This runs after mount
  // because sessionStorage does not exist on the server render.
  useEffect(() => {
    const draft = loadDraft();
    if (draft) reset(draft);
  }, [reset]);

  const onSubmit = async (data: JobSelectionForm) => {
    setShowErrorMessage(false);
    setShowProgress(true);
    saveDraft(data);

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeText: data.resume,
          job: data.jobTitle,
          jobType: data.jobType,
          jobLocation: data.location,
        }),
      });
      const result = response.ok ? await response.json() : null;

      if (!result?.threadId) {
        setShowErrorMessage(true);
        setShowProgress(false);
        return;
      }

      // The run page shows progress, then the job matches once the agent pauses for a choice
      router.push(`/runs/${encodeURIComponent(result.threadId)}/matches`);
    } catch {
      setShowErrorMessage(true);
      setShowProgress(false);
    }
  };

  return (
    <Box className="flex items-center justify-center w-screen mt-10">
      <Card className="w-[400px] p-8 shadow-lg">
        <Box className="flex flex-col gap-6">
          <Box className="flex flex-col gap-1">
            <Typography variant="h5" fontWeight="bold">
              Tailor Your Resume
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Get personalized job matches
            </Typography>
          </Box>

          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <Box className="flex flex-col gap-2">
              <Typography variant="body2" fontWeight="600">
                Paste Resume
              </Typography>
              <Controller
                name="resume"
                control={control}
                rules={{
                  required: "Resume is required",
                  maxLength: {
                    value: MAX_RESUME_CHARS,
                    message: `Resume must be at most ${MAX_RESUME_CHARS.toLocaleString("en-US")} characters`,
                  },
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    multiline
                    rows={8}
                    placeholder="Paste your resume text"
                    variant="outlined"
                    fullWidth
                    error={!!errors.resume}
                    helperText={errors.resume?.message}
                  />
                )}
              />
            </Box>

            <Box className="flex flex-col gap-2">
              <Typography variant="body2" fontWeight="600">
                Job Title
              </Typography>
              <Controller
                name="jobTitle"
                control={control}
                rules={{ required: "Job title is required" }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    placeholder="e.g. Senior Software Engineer"
                    variant="outlined"
                    fullWidth
                    error={!!errors.jobTitle}
                    helperText={errors.jobTitle?.message}
                  />
                )}
              />
            </Box>

            <Box className="flex flex-col gap-2">
              <Typography variant="body2" fontWeight="600">
                Location
              </Typography>
              <Controller
                name="location"
                control={control}
                rules={{ required: "Location is required" }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    placeholder="e.g. San Francisco, CA"
                    variant="outlined"
                    fullWidth
                    error={!!errors.location}
                    helperText={errors.location?.message}
                  />
                )}
              />
            </Box>

            <Box className="flex flex-col gap-2">
              <Typography variant="body2" fontWeight="600">
                Job Type
              </Typography>
              <Controller
                name="jobType"
                control={control}
                rules={{ required: "Select a job type" }}
                render={({ field }) => (
                  <>
                    <ToggleButtonGroup
                      {...field}
                      exclusive
                      // Clicking the selected button again gives null: keep the current choice
                      onChange={(_, value: string | null) => {
                        if (value !== null) field.onChange(value);
                      }}
                      aria-label="job type"
                      fullWidth
                    >
                      {JOB_TYPES.map(({ value, label }) => (
                        <ToggleButton key={value} value={value}>
                          {label}
                        </ToggleButton>
                      ))}
                    </ToggleButtonGroup>
                    {errors.jobType && (
                      <FormHelperText error>{errors.jobType.message}</FormHelperText>
                    )}
                  </>
                )}
              />
            </Box>

            {!showProgress && (
              <Button
                type="submit"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                fullWidth
              >
                Find Matching Jobs
              </Button>
            )}
            {showProgress && !showErrorMessage && (
              <Box className="flex  gap-3 justify-center items-center h-full">
                <Watch
                  visible={true}
                  height="60"
                  width="60"
                  radius="40"
                  color={theme.palette.primary.main}
                  ariaLabel="watch-loading"
                  wrapperStyle={{}}
                  wrapperClass=""
                />
                <Typography variant="body2" color="text.secondary">
                  Starting agent...
                </Typography>
              </Box>
            )}
            {showErrorMessage && (
              <Box className="flex  gap-3 justify-center items-center h-full">
                <Typography variant="body2" color="error">
                  <ErrorOutlineIcon /> An error occurred while processing your
                  request. Please try again.
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Card>
    </Box>
  );
};
