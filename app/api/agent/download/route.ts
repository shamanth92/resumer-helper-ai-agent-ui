import { badRequest, proxyToAgent } from "../../../lib/agentProxy";

// A fresh download link for a finished run. Signed links expire after minutes, so one is
// requested at click time instead of keeping the link from when the run completed.
export async function GET(request: Request) {
  const threadId = new URL(request.url).searchParams.get("threadId");
  if (!threadId) {
    return badRequest("threadId is required");
  }

  return proxyToAgent("download", { query: { threadId }, redirectAsUrl: true });
}
