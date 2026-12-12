import { readFile } from "node:fs/promises";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  if (
    process.env.NODE_ENV !== "development" ||
    !process.env.SOURCE_ARCHIVE_PATH
  )
    return new Response("Not found", { status: 404 });
  try {
    const bytes = await readFile(process.env.SOURCE_ARCHIVE_PATH);
    return new Response(bytes, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition":
          'attachment; filename="filing-desk-india-source.zip"',
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new Response("Source archive is being prepared.", { status: 503 });
  }
}
