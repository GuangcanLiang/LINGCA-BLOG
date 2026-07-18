import { contentRepository } from "@/lib/content";
export async function GET() {
  try { await contentRepository.listPublished(); return Response.json({ status: "ready" }); }
  catch { return Response.json({ status: "not_ready" }, { status: 503 }); }
}
