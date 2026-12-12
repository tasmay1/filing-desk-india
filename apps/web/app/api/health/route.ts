import { deploymentReady } from "@/lib/config";
export const dynamic = "force-dynamic";
export async function GET() {
  const stage = process.env.DEPLOYMENT_STAGE || "local";
  const ready = deploymentReady();
  return Response.json(
    {
      status: ready ? "ok" : "unready",
      stage,
      revision:
        process.env.RAILWAY_GIT_COMMIT_SHA?.slice(0, 12) ??
        process.env.RELEASE_REVISION?.slice(0, 12) ??
        null,
    },
    { status: ready ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
