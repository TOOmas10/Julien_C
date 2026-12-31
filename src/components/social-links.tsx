import { Phone } from "lucide-react";
import { SITE } from "@/lib/site";

/**
 * Liens Instagram / email / WhatsApp, dessinés en Tailwind.
 * Au repos : lavande discret, accordé au fond. Au survol, au clavier ou au
 * toucher : chaque icône prend les couleurs de sa marque.
 */

// Traits des icônes : ils suivent la couleur du texte du lien (`currentColor`).
function InstagramGlyph() {
  return (
    <span className="relative block size-[22px] rounded-[7px] border-2 border-current">
      <span className="absolute left-1/2 top-1/2 size-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-current" />
      <span className="absolute right-[2px] top-[2px] size-[3px] rounded-full bg-current" />
    </span>
  );
}

function MailGlyph() {
  return (
    <span className="relative block h-[18px] w-[24px] overflow-hidden rounded-[4px] border-2 border-current">
      {/* Rabat : un carré tourné dont on ne voit que la pointe du bas */}
      <span className="absolute -top-[11px] left-1/2 size-[17px] -translate-x-1/2 rotate-45 rounded-[3px] border-2 border-current" />
    </span>
  );
}

function WhatsappGlyph() {
  return (
    <span className="relative flex size-[24px] items-center justify-center rounded-full rounded-bl-[3px] border-2 border-current">
      <Phone className="size-[12px] fill-current" strokeWidth={1.5} />
    </span>
  );
}

const LINKS = [
  {
    label: "Instagram",
    href: SITE.instagram,
    Glyph: InstagramGlyph,
    brand:
      "bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285aeb_90%)]",
    glow: "hover:shadow-[0_6px_24px_rgba(214,36,159,0.55)] focus-visible:shadow-[0_6px_24px_rgba(214,36,159,0.55)]",
  },
  {
    label: "Email",
    href: `mailto:${SITE.email}`,
    Glyph: MailGlyph,
    brand: "bg-[#ea4335]",
    glow: "hover:shadow-[0_6px_24px_rgba(234,67,53,0.55)] focus-visible:shadow-[0_6px_24px_rgba(234,67,53,0.55)]",
  },
  {
    label: "WhatsApp",
    href: SITE.whatsapp,
    Glyph: WhatsappGlyph,
    brand: "bg-[#25d366]",
    glow: "hover:shadow-[0_6px_24px_rgba(37,211,102,0.5)] focus-visible:shadow-[0_6px_24px_rgba(37,211,102,0.5)]",
  },
];

export default function SocialLinks({
  className = "",
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  return (
    <div className={`gap-3 items-center ${className}`}>
      {LINKS.map(({ label, href, Glyph, brand, glow }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          onClick={onNavigate}
          className={`group relative flex size-[42px] items-center justify-center overflow-hidden rounded-[12px] border border-[rgba(140,120,255,0.3)] bg-[rgba(12,9,48,0.55)] text-[rgba(200,190,255,0.85)] outline-none transition-all duration-300 ease-out hover:-translate-y-[2px] hover:scale-110 hover:border-transparent hover:text-white focus-visible:border-white focus-visible:text-white active:scale-95 active:text-white motion-reduce:transform-none ${glow}`}
        >
          {/* Couleurs de la marque, en fondu */}
          <span
            aria-hidden="true"
            className={`absolute -inset-px opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-100 ${brand}`}
          />
          <span aria-hidden="true" className="relative">
            <Glyph />
          </span>
        </a>
      ))}
    </div>
  );
}
