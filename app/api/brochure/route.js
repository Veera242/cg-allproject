import { projects } from "../../data";

// Streams a project's brochure PDF as a file download.
// Only brochures listed in data.js can be served (looked up by slug), so this
// can't be used to proxy arbitrary URLs.
export const dynamic = "force-dynamic";

export async function GET(request) {
  const slug = new URL(request.url).searchParams.get("slug") || "";
  const project = projects.find((p) => p.slug === slug);

  if (!project || !project.brochure) {
    return new Response("Brochure not found", { status: 404 });
  }

  const filename = `Casagrand-${project.name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")}-Brochure.pdf`;

  try {
    const upstream = await fetch(project.brochure, { cache: "no-store" });
    const type = upstream.headers.get("content-type") || "";
    if (!upstream.ok || !upstream.body || !type.includes("pdf")) throw new Error("bad upstream");

    const headers = {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "public, max-age=3600",
    };
    const len = upstream.headers.get("content-length");
    if (len) headers["Content-Length"] = len;

    return new Response(upstream.body, { status: 200, headers });
  } catch {
    // If streaming fails, send the visitor straight to the original PDF instead.
    return Response.redirect(project.brochure, 302);
  }
}
