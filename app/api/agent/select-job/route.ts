import { badRequest, proxyToAgent, readJsonBody } from "../../../lib/agentProxy";

// Choose one of the ranked jobs and resume the run
export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (!body) {
    return badRequest("Invalid JSON body");
  }

  const { threadId, selectedJobIndex } = body;
  return proxyToAgent("selectJob", {
    method: "POST",
    body: { threadId, selectedJobIndex },
  });
}
