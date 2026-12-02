/* Logo officiel (micro + bandeau). Fichier : public/logo.jpg. Rond, comme un avatar de chaine. */
/* eslint-disable @next/next/no-img-element */
export default function Logo({ size = 36 }: { size?: number }) {
  return <img src="/logo.jpg" width={size} height={size} alt="" className="logo-img" decoding="async" />;
}
