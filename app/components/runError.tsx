"use client";
import Link from "next/link";
import { Box, Button, Typography } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

const MAX_DETAIL_LENGTH = 300;

interface RunErrorProps {
  message: string;
  /** The error text the agent reported, shown under the message (shortened if long). */
  detail?: string;
}

export const RunError = ({ message, detail }: RunErrorProps) => (
  <Box
    className="flex flex-col items-center gap-4 justify-center"
    sx={{ height: "calc(100vh - 80px)" }}
  >
    <Typography variant="h6" color="error" className="flex items-center gap-2">
      <ErrorOutlineIcon /> {message}
    </Typography>
    {detail && (
      <Typography variant="body2" color="text.secondary" className="max-w-[500px] text-center">
        {detail.length > MAX_DETAIL_LENGTH ? `${detail.slice(0, MAX_DETAIL_LENGTH)}…` : detail}
      </Typography>
    )}
    {/* The form is prefilled from what was typed, so trying again costs one click */}
    <Button component={Link} href="/" variant="outlined">
      Try again
    </Button>
  </Box>
);
