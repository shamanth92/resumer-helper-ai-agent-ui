import { redirect } from "next/navigation";

// /runs/<id> has no screen of its own. Send it to the first step; that page forwards the
// user to the right one if the run has already moved on.
export default async function RunPage({
  params,
}: {
  params: Promise<{ threadId: string }>;
}) {
  const { threadId } = await params;
  redirect(`/runs/${encodeURIComponent(threadId)}/matches`);
}
