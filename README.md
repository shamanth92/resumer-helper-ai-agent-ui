# Resume Helper AI

An intelligent resume tailoring application that uses AI agents to analyze your resume, search for matching jobs, and automatically optimize your resume for specific job postings.

## Features

- **Resume Analysis**: Upload your resume and get AI-powered analysis
- **Job Search**: Automatically search for relevant jobs based on your profile
- **Gap Analysis**: Identify missing skills and keywords to improve your resume
- **Resume Tailoring**: Generate optimized resumes tailored to specific job postings
- **Real-time Status Updates**: Track the AI agent's progress through various stages
- **Job Matching**: Get ranked job matches with similarity scores
- **Download Optimized Resume**: Download your tailored resume as a DOCX

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **UI Components**: Material-UI (MUI), Tailwind CSS
- **Form Management**: React Hook Form
- **Animations**: react-loader-spinner
- **Backend**: Next.js API Routes
- **AI Agent**: TypeScript backend (separate service)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm, yarn, pnpm, or bun
- TypeScript backend service running on `http://localhost:5000`

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd resume-helper-ui
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. Run the development server:
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
app/
├── page.tsx                    # / - job search form
├── runs/[threadId]/
│   ├── page.tsx                # redirects to the matches step
│   ├── matches/page.tsx        # progress, then the ranked job matches
│   └── result/page.tsx         # progress, then gap analysis and download
├── api/agent/
│   ├── route.ts                # POST start a run, GET poll its status
│   ├── download/route.ts       # GET a fresh signed download link
│   └── select-job/route.ts     # POST choose a job
├── theme.ts                    # MUI theme (colours, button style)
├── lib/agentProxy.ts           # forwards requests to the agent service
├── lib/formDraft.ts            # keeps form input in sessionStorage for "Try again"
├── hooks/useAgentRun.ts        # polls a run's status
├── types/agent.ts              # shapes returned by the agent service
├── components/
│   ├── header.tsx              # Application header (in the root layout)
│   ├── jobSelection.tsx        # Job search form with React Hook Form
│   ├── jobMatches.tsx          # Display ranked job matches
│   ├── jobDetailsDialog.tsx    # Job details modal
│   ├── TailorResume.tsx        # Resume tailoring results
│   ├── progressView.tsx        # Spinner with the current agent step
│   ├── runError.tsx            # Error message, agent error text, "Try again" link
│   └── successAnimation.tsx    # Success animation component
└── util/
    └── loadingStates.ts        # Loading state constants
```

## Pages

| URL | Shows |
| --- | --- |
| `/` | The job search form. Submitting starts a run and goes to its matches page. |
| `/runs/<threadId>/matches` | Progress while the agent parses, searches and ranks, then the top matches. |
| `/runs/<threadId>/result` | Progress while the agent tailors, then the gap analysis and download. |

The agent service is the source of truth for where a run is. Each page checks the run's
status and redirects if the URL is for the wrong step (for example `/matches` for a
finished run goes to `/result`), so refreshing, the back button and bookmarks all work.

## API Endpoints

These are the UI's own routes; they forward to the agent service and pass its status
codes and errors through.

### POST `/api/agent`
Start the AI agent to analyze resume and search for jobs.

**Request Body:**
```json
{
  "resumeText": "string",
  "job": "string",
  "jobType": "string",
  "jobLocation": "string"
}
```

**Response:**
```json
{
  "threadId": "string",
  "rankedJobs": []
}
```

### GET `/api/agent?threadId={threadId}`
Poll the agent status to check progress.

**Response:**
```json
{
  "status": "running | parsing_resume | searching_jobs | gap_analysis | ranking_jobs | tailoring_resume | waiting_for_input | completed | failed",
  "data": {
    "rankedJobs": [],
    "gapAnalysis": {
      "matchingSkills": [],
      "missingSkills": [],
      "keywordsToAdd": [],
      "experienceAlignment": "string"
    }
  },
  "error": "string (only when status is failed)"
}
```

### GET `/api/agent/download?threadId={threadId}`
Get a freshly signed download link for a finished run.

**Response:** `{ "url": "string (signed S3 URL, short-lived)" }`, or the agent's error with its
status code (404 unknown run, 409 not finished, 410 file expired).

### POST `/api/agent/select-job`
Select a job and trigger resume tailoring.

**Request Body:**
```json
{
  "threadId": "string",
  "selectedJobIndex": "number"
}
```

## Agent Status Flow

1. **running** - Agent started
2. **parsing_resume** - Parsing the uploaded resume
3. **searching_jobs** - Searching for matching jobs
4. **gap_analysis** - Performing gap analysis
5. **ranking_jobs** - Ranking jobs by relevance
6. **waiting_for_input** - Waiting for user to select a job
7. **tailoring_resume** - Tailoring resume for selected job
8. **completed** - Process completed successfully
9. **failed** - Process failed

## Key Features Implementation

### Polling Mechanism
The `useAgentRun` hook polls `GET /api/agent` every 3 seconds, one request at a time:
- The matches page polls until the status reaches `waiting_for_input` (or `failed`)
- The result page polls until the status reaches `completed` (or `failed`)
- Polling stops when the page is left, and gives up after repeated network failures

### Gap Analysis Display
The gap analysis shows:
- **Matching Skills**: Skills that align with the job
- **Missing Skills**: Skills you need to add
- **Keywords to Add**: ATS-friendly keywords
- **Experience Alignment**: How your experience matches

### Resume Download
Signed S3 links expire after a few minutes, so the link is not kept from when the run
completed. Clicking "Download New Resume" asks `/api/agent/download` for a fresh one and
opens it; if that fails, the error is shown under the button.

### Errors and Try again
A failed run shows the agent's error text (shortened) and a "Try again" link. The form
fields are saved to `sessionStorage` when you submit, so "Try again" returns to a prefilled
form. The saved copy (which includes the resume text) is tied to the browser tab and is
removed when a run completes.

## Environment Variables

Add the environment variable for the backend API URL - AGENT_URL=https://resume-helper-agent.onrender.com

## Build

```bash
npm run build
# or
yarn build
# or
pnpm build
```

## Deploy on Vercel

The easiest way to deploy is using the [Vercel Platform](https://vercel.com/new):

1. Push your code to GitHub
2. Import the repository in Vercel
3. Configure environment variables if needed
4. Deploy

Live App URL - https://resumer-helper-ai-agent-ui.vercel.app/

Live Demo - https://youtu.be/xm2aHk8Rbhg
