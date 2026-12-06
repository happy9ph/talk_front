import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { APP_NAME, SITE_URL, SLOGAN } from "@/lib/config";
import { getDict, isLocale } from "@/lib/i18n";
import { LOGO_DATA_URI, LOGO_RATIO } from "@/lib/logoData";

// Image d'apercu des liens partages (WhatsApp, Facebook, X, LinkedIn...) : 1200x630, generee a la demande puis mise en cache.
// ?t= titre de la page, ?k= surtitre (rubrique). Sans parametre : carte de marque.
// Police (OFL) : Roboto, la police des applis que le public connait (Android, Facebook). Bold pour le titre, Medium pour le reste.
const fonts = Promise.all([
  readFile(join(process.cwd(), "assets/og/Roboto-Bold.ttf")),
  readFile(join(process.cwd(), "assets/og/Roboto-Medium.ttf")),
]);

export async function GET(req: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const loc = isLocale(lang) ? lang : "fr";
  const sp = new URL(req.url).searchParams;
  const title = (sp.get("t") || "").slice(0, 110).trim();
  const kicker = (sp.get("k") || "").slice(0, 40).trim();
  const tagline = getDict(loc).meta.description;
  const host = SITE_URL.replace(/^https?:\/\//, "");
  const big = title || APP_NAME;
  const [bold, medium] = await fonts;
  const size = big.length > 70 ? 58 : big.length > 40 ? 70 : 88;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f4f1eb", color: "#0f1724", fontFamily: "Roboto", fontWeight: 500 }}>
        <div style={{ width: 28, height: "100%", background: "#46658f", display: "flex" }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "64px 80px 56px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO_DATA_URI} width={Math.round(88 * LOGO_RATIO)} height={88} alt="" />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: -0.5 }}>{APP_NAME}</span>
              <span style={{ fontSize: 22, color: "#46658f", letterSpacing: 3, textTransform: "uppercase" }}>{SLOGAN}</span>
            </div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            {kicker && <span style={{ fontSize: 26, color: "#46658f", letterSpacing: 4, textTransform: "uppercase", marginBottom: 18 }}>{kicker}</span>}
            <span style={{ fontSize: size, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1.5 }}>{big}</span>
            {!title && <span style={{ fontSize: 28, color: "#4a5568", marginTop: 24, lineHeight: 1.35 }}>{tagline}</span>}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "2px solid #d9d3c7", paddingTop: 24, fontSize: 22, color: "#4a5568" }}>
            <span>Viens et Vois Church · Lusaka</span>
            <span>{host}</span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200, height: 630,
      fonts: [{ name: "Roboto", data: bold, weight: 700, style: "normal" }, { name: "Roboto", data: medium, weight: 500, style: "normal" }],
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" } },
  );
}
