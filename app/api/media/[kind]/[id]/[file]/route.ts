import { resolveFile } from "@/lib/api/content-api";

// Redirige vers le fichier du stockage avec un lien signe encore valable (voir resolveFile).
export async function GET(_: Request, { params }: { params: Promise<{ kind: string; id: string; file: string }> }) {
  const { kind, id, file } = await params;
  const url = await resolveFile(kind, id, file).catch((e) => { console.error("Lien de fichier indisponible", e); return undefined; });
  if (url) return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "public, max-age=300, s-maxage=300" } });
  return new Response(null, { status: url === null ? 404 : 502, headers: { "Cache-Control": "no-store" } });
}
