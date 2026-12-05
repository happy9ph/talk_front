import Link from "next/link";
import Icon from "@/components/ui/Icon";

export default function SupportBanner({ title, text, cta, href }: { title: string; text: string; cta: string; href: string }) {
  return (
    <section className="support-band dark">
      <div className="container">
        <span className="support-icon"><Icon name="heart" size={26} /></span>
        <h2>{title}</h2>
        <p>{text}</p>
        <Link className="btn light" href={href}>{cta}</Link>
      </div>
    </section>
  );
}
