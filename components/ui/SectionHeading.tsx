import Link from "next/link";
import Icon from "./Icon";

export default function SectionHeading({ title, text, href, linkLabel, id, as: Tag = "h2" }: {
  title: string; text?: string; href?: string; linkLabel?: string; id?: string; as?: "h2" | "h3";
}) {
  return (
    <div className="section-heading">
      <div>
        <Tag id={id}>{title}</Tag>
        {text && <p>{text}</p>}
      </div>
      {href && linkLabel && <Link href={href} className="see-all">{linkLabel} <Icon name="arrowRight" size={16} /></Link>}
    </div>
  );
}
