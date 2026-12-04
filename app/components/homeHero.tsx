"use client";
import type { ReactNode } from "react";
import { Box, Chip, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import SearchIcon from "@mui/icons-material/Search";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";

const STEPS: { icon: ReactNode; label: string }[] = [
  { icon: <SearchIcon />, label: "Find jobs that match your resume" },
  { icon: <TrackChangesIcon />, label: "See the skills you are missing" },
  { icon: <DescriptionOutlinedIcon />, label: "Download a resume tailored to the job" },
];

export const HomeHero = () => (
  <Box className="flex flex-col gap-6 max-w-[520px]">
    <Chip
      label="AI RESUME TAILORING"
      color="primary"
      size="small"
      sx={{ alignSelf: "flex-start", fontWeight: 700, letterSpacing: 0.5 }}
      variant="outlined"
    />

    <Typography component="h1" fontWeight="800" sx={{ fontSize: { xs: 36, md: 48 }, lineHeight: 1.1 }}>
      Tailor your resume for the{" "}
      <Box component="span" sx={{ color: "primary.main" }}>
        right job.
      </Box>
    </Typography>

    <Typography color="text.secondary" sx={{ fontSize: 18 }}>
      Paste your resume and we find open roles that fit it. Pick one, and we show where your
      resume falls short and give you a version rewritten for that job.
    </Typography>

    <Box className="flex gap-4 mt-2">
      {STEPS.map(({ icon, label }) => (
        <Box key={label} className="flex flex-col items-center gap-2 text-center flex-1 max-w-[130px]">
          <Box
            className="flex items-center justify-center rounded-xl"
            sx={(theme) => ({
              width: 52,
              height: 52,
              color: theme.palette.primary.main,
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
            })}
          >
            {icon}
          </Box>
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
        </Box>
      ))}
    </Box>
  </Box>
);
