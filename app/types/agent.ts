import type { LOADING_STATES } from "../util/loadingStates";

/** Statuses the agent service reports (see getAgentStatus). */
export type AgentStatus = keyof typeof LOADING_STATES;

export interface RankedJob {
  job_id?: string;
  job_title: string;
  employer_name: string;
  employer_logo: string;
  job_location: string;
  job_employment_types?: string[];
  job_description: string;
  job_highlights?: Record<string, string[]>;
  similarity: number;
}

export interface GapAnalysis {
  matchingSkills: string[];
  missingSkills: string[];
  keywordsToAdd: string[];
  experienceAlignment: string;
}

export interface AgentRunData {
  rankedJobs?: RankedJob[];
  selectedJob?: Pick<RankedJob, "job_title" | "employer_name" | "job_location"> & {
    job_apply_link?: string;
  };
  gapAnalysis?: GapAnalysis;
}

export interface AgentStatusResponse {
  status: AgentStatus;
  data?: AgentRunData;
  error?: string;
}
