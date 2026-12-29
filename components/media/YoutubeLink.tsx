import Icon from "@/components/ui/Icon";

// Sortie facultative vers YouTube : lien discret, jamais l'action principale (la lecture se fait sur le site).
export default function YoutubeLink({ href, label, className = "" }: { href: string; label: string; className?: string }) {
  return (
    <a className={`yt-link ${className}`.trim()} href={href} target="_blank" rel="noopener noreferrer">
      {label} <Icon name="external" size={14} />
    </a>
  );
}
