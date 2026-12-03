import { LOGO_DATA_URI, LOGO_RATIO } from "@/lib/logoData";

// Logo officiel Talk The Talk (micro + eclairs + bandeau), `size` = hauteur en px. Decoratif : le lien parent porte le nom accessible.
// Sur fond sombre (header, footer, sections .dark) le CSS le passe en blanc via un filtre.
export default function Logo({ size = 40 }: { size?: number }) {
  /* eslint-disable-next-line @next/next/no-img-element */
  return <img className="logo-img" src={LOGO_DATA_URI} width={Math.round(size * LOGO_RATIO)} height={size} alt="" />;
}
