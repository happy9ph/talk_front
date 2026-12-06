import { ImageResponse } from "next/og";
import { LOGO_DATA_URI, LOGO_RATIO } from "@/lib/logoData";

// Icone de l'ecran d'accueil iPhone/iPad (180x180), composee a partir du logo sur fond blanc.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const h = 120;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#ffffff" }}>
        <img src={LOGO_DATA_URI} width={Math.round(h * LOGO_RATIO)} height={h} alt="" />
      </div>
    ),
    size,
  );
}
