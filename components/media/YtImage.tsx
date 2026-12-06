"use client";
import { useEffect, useRef, useState } from "react";
import { ytThumb } from "@/lib/utils/youtube";

// Miniature officielle YouTube en haute definition, avec repli automatique :
// maxresdefault si la video en a une (YouTube renvoie sinon une image grise de 120x90), sinon hqdefault.
export default function YtImage({ id, priority }: { id: string; priority?: boolean }) {
  const [q, setQ] = useState<"maxres" | "hq">("maxres");
  const [loaded, setLoaded] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  // Tant que l'image n'est pas la (ou que la version HD s'avere absente), un squelette anime occupe la place,
  // puis la miniature apparait en fondu (voir "Chargement des videos" dans globals.css).
  const check = (el: HTMLImageElement | null) => {
    if (!el?.complete) return;
    if (q === "maxres" && el.naturalWidth <= 120) { setLoaded(false); setQ("hq"); }
    else if (el.naturalWidth > 0) setLoaded(true);
  };
  // L'image rendue cote serveur peut avoir fini de charger avant l'hydratation (onLoad/onError deja passes).
  useEffect(() => { check(img.current); });
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      ref={img}
      src={ytThumb(id, q)}
      className={`${q === "maxres" ? "yt-max" : "yt"}${loaded ? " is-loaded" : ""}`}
      alt=""
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onLoad={(e) => check(e.currentTarget)}
      onError={() => { if (q === "maxres") setQ("hq"); else setLoaded(true); }}
    />
  );
}
