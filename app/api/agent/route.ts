import { badRequest, proxyToAgent, readJsonBody } from "../../lib/agentProxy";

// Start a run
export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (!body) {
    return badRequest("Invalid JSON body");
  }

  const { resumeText, job, jobType, jobLocation } = body;
  return proxyToAgent("startAgent", {
    method: "POST",
    body: { resumeText, job, jobType, jobLocation },
  });
}

// Poll a run's status
export async function GET(request: Request) {
  const threadId = new URL(request.url).searchParams.get("threadId");
  if (!threadId) {
    return badRequest("threadId is required");
  }

  return proxyToAgent("getAgentStatus", { query: { threadId } });
}
