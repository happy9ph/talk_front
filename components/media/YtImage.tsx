"use client";
import { useEffect, useRef, useState } from "react";
import { ytThumb } from "@/lib/utils/youtube";

// Miniature officielle YouTube en haute definition, avec repli automatique :
// maxresdefault si la video en a une (YouTube renvoie sinon une image grise de 120x90), sinon hqdefault.
export default function YtImage({ id, priority }: { id: string; priority?: boolean }) {
  const [q, setQ] = useState<"maxres" | "hq">("maxres");
  const img = useRef<HTMLImageElement>(null);
  const check = (el: HTMLImageElement | null) => {
    if (q === "maxres" && el?.complete && el.naturalWidth <= 120) setQ("hq");
  };
  // L'image rendue cote serveur peut avoir fini de charger avant l'hydratation (onLoad/onError deja passes).
  useEffect(() => { check(img.current); });
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      ref={img}
      src={ytThumb(id, q)}
      className={q === "maxres" ? "yt-max" : "yt"}
      alt=""
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onLoad={(e) => check(e.currentTarget)}
      onError={() => setQ("hq")}
    />
  );
}
