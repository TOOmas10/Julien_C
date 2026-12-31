import Link from "next/link";
import AuthSlot from "./auth-slot";
import MobileNav from "./mobile-nav";
import SocialLinks from "./social-links";

const navLinkClass =
  "no-underline cursor-pointer text-white font-bold relative inline-block py-[6px] transition-colors duration-[250ms] ease hover:text-[var(--primary-color)] after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[2px] after:bg-[var(--primary-color)] after:transition-[width] after:duration-300 hover:after:w-full";

type NavLink = { href: string; label: string; desktopLabel?: string };

const COMMON_LINKS: NavLink[] = [
  { href: "/calendrier", label: "Calendrier" },
  { href: "/avis", label: "Avis" },
  { href: "/a-venir", label: "À Venir", desktopLabel: "A Venir" },
  { href: "/photos", label: "Photos" },
];

const HOME_LINKS = [{ href: "/#presentation", label: "Présentation" }, ...COMMON_LINKS];
const INNER_LINKS = [{ href: "/", label: "Accueil" }, ...COMMON_LINKS];

/** `home` : variante de l'accueil (lien « Présentation » et bouton « Réserver »). */
export default function Header({ home = false }: { home?: boolean }) {
  const links = home ? HOME_LINKS : INNER_LINKS;

  return (
    <nav className="fixed top-0 left-0 z-[100] w-screen flex font-[Optima] justify-between items-center px-[16px] md:px-[50px] py-[6px] animate-[fadeDown_0.7s_ease_both]">
      {/* Left: user / login */}
      <AuthSlot />

      {/* Center: nav links (desktop only) */}
      <div className={`hidden md:flex ${home ? "gap-9" : "gap-10"} items-center text-[0.95rem] uppercase tracking-[1px]`}>
        {links.map(({ href, label, desktopLabel }) => (
          <Link key={href} href={href} className={navLinkClass}>
            {desktopLabel ?? label}
          </Link>
        ))}
        {home && (
          <Link
            href="/#contact"
            className="no-underline cursor-pointer bg-[var(--primary-color)] px-6 py-2 text-white font-bold rounded-lg uppercase tracking-[1px] transition-[transform,box-shadow] duration-[250ms] ease hover:-translate-y-[2px] hover:shadow-[0_0_25px_var(--primary-glow)]"
          >
            Réserver
          </Link>
        )}
      </div>

      {/* Right: socials (desktop) + hamburger (mobile) */}
      <div className="flex items-center gap-3">
        <SocialLinks className="hidden md:flex" />
        <MobileNav links={links} />
      </div>
    </nav>
  );
}
