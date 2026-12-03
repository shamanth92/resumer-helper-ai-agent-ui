"use client";
import { Box, Typography, useTheme } from "@mui/material";
import { Watch } from "react-loader-spinner";
import { LOADING_STATES } from "../util/loadingStates";
import type { AgentStatus } from "../types/agent";

export const ProgressView = ({ status }: { status?: AgentStatus }) => {
  const theme = useTheme();
  const label = (status && LOADING_STATES[status]) || "Loading";

  return (
    <Box
      className="flex flex-col items-center gap-2 justify-center"
      sx={{ height: "calc(100vh - 80px)" }}
    >
      <Watch
        visible={true}
        height="80"
        width="80"
        radius="48"
        color={theme.palette.primary.main}
        ariaLabel="watch-loading"
        wrapperStyle={{}}
        wrapperClass=""
      />
      <Typography variant="body2" color="text.secondary" role="status">
        {label}...
      </Typography>
    </Box>
  );
};
