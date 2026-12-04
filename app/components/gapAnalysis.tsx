"use client";
import type { ReactNode } from "react";
import { Box, Chip, Paper, Typography } from "@mui/material";
import BarChartIcon from "@mui/icons-material/BarChart";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import type { GapAnalysis as GapAnalysisData } from "../types/agent";

type Tone = "success" | "warning" | "primary";

const Card = ({
  title,
  icon,
  tone,
  children,
}: {
  title: string;
  icon: ReactNode;
  tone: Tone;
  children: ReactNode;
}) => (
  <Paper variant="outlined" className="p-5 flex flex-col gap-3">
    <Box className="flex items-center gap-2">
      <Box sx={{ display: "flex", color: `${tone}.main` }}>{icon}</Box>
      <Typography variant="subtitle1" fontWeight="bold">
        {title}
      </Typography>
    </Box>
    {children}
  </Paper>
);

const Stat = ({ count, label, tone }: { count: number; label: string; tone: Tone }) => (
  <Paper variant="outlined" className="flex-1 px-4 py-3 flex items-baseline gap-2">
    <Typography variant="h5" fontWeight="bold" sx={{ color: `${tone}.main` }}>
      {count}
    </Typography>
    <Typography variant="body2" color="text.secondary">
      {label}
    </Typography>
  </Paper>
);

const SkillList = ({
  items,
  icon,
  tone,
}: {
  items: string[];
  icon: ReactNode;
  tone: Tone;
}) => (
  <Box component="ul" className="flex flex-col gap-2 m-0 p-0 list-none">
    {items.map((item, index) => (
      <Box component="li" key={`${item}-${index}`} className="flex items-start gap-2">
        <Box sx={{ display: "flex", mt: "2px", color: `${tone}.main` }}>{icon}</Box>
        <Typography variant="body2">{item}</Typography>
      </Box>
    ))}
  </Box>
);

/** The gap analysis for the chosen job. Sections with nothing to show are left out. */
export const GapAnalysis = ({ analysis }: { analysis?: GapAnalysisData }) => {
  const matching = analysis?.matchingSkills ?? [];
  const missing = analysis?.missingSkills ?? [];
  const keywords = analysis?.keywordsToAdd ?? [];
  const alignment = analysis?.experienceAlignment;

  if (!matching.length && !missing.length && !keywords.length && !alignment) {
    return null;
  }

  return (
    <Box className="flex flex-col gap-4 mb-6">
      <Box className="flex items-center gap-2">
        <BarChartIcon color="primary" />
        <Typography variant="h6" fontWeight="bold">
          Gap Analysis
        </Typography>
      </Box>

      <Box className="flex flex-col gap-3 sm:flex-row">
        <Stat count={matching.length} label="Matching skills" tone="success" />
        <Stat count={missing.length} label="Missing skills" tone="warning" />
        <Stat count={keywords.length} label="Keywords to add" tone="primary" />
      </Box>

      <Box className="grid gap-4 md:grid-cols-2">
        {matching.length > 0 && (
          <Card title="Matching Skills" tone="success" icon={<CheckCircleOutlineIcon fontSize="small" />}>
            <SkillList
              items={matching}
              tone="success"
              icon={<CheckCircleOutlineIcon sx={{ fontSize: 18 }} />}
            />
          </Card>
        )}

        {missing.length > 0 && (
          <Card title="Missing Skills" tone="warning" icon={<AddCircleOutlineIcon fontSize="small" />}>
            <SkillList
              items={missing}
              tone="warning"
              icon={<AddCircleOutlineIcon sx={{ fontSize: 18 }} />}
            />
          </Card>
        )}

        {keywords.length > 0 && (
          <Card title="Keywords to Add" tone="primary" icon={<LocalOfferOutlinedIcon fontSize="small" />}>
            <Box className="flex flex-wrap gap-2">
              {keywords.map((keyword, index) => (
                <Chip key={`${keyword}-${index}`} label={keyword} size="small" variant="outlined" />
              ))}
            </Box>
          </Card>
        )}

        {alignment && (
          <Card title="Experience Alignment" tone="primary" icon={<AutoAwesomeOutlinedIcon fontSize="small" />}>
            <Typography variant="body2" color="text.secondary">
              {alignment}
            </Typography>
          </Card>
        )}
      </Box>
    </Box>
  );
};
