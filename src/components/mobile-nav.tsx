"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import SocialLinks from "./social-links";

// true côté navigateur, false pendant le rendu serveur (évite un écart d'hydratation).
const subscribeNoop = () => () => {};
function useIsClient() {
  return useSyncExternalStore(subscribeNoop, () => true, () => false);
}

interface NavLink {
  href: string;
  label: string;
}

export default function MobileNav({ links }: { links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const isClient = useIsClient();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  function close() {
    setOpen(false);
  }

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        className="flex md:hidden flex-col justify-center items-center w-[40px] h-[40px] gap-[5px] cursor-pointer bg-transparent border-none p-0"
      >
        <span
          className={`block h-[2px] bg-white rounded-full transition-all duration-300 ${
            open ? "w-[22px] translate-y-[7px] rotate-45" : "w-[22px]"
          }`}
        />
        <span
          className={`block h-[2px] bg-white rounded-full transition-all duration-300 ${
            open ? "w-[22px] opacity-0" : "w-[16px]"
          }`}
        />
        <span
          className={`block h-[2px] bg-white rounded-full transition-all duration-300 ${
            open ? "w-[22px] -translate-y-[7px] -rotate-45" : "w-[22px]"
          }`}
        />
      </button>

      {/* Overlay + tiroir rendus dans <body> : le header parent garde un
          `transform` (animation fadeDown), ce qui casserait le `position: fixed`
          (tiroir limité à la hauteur du header, liens sans fond). */}
      {isClient && createPortal(
        <>
          {/* Overlay */}
          <div
            className={`fixed inset-0 z-[110] bg-black/70 backdrop-blur-[4px] transition-opacity duration-300 md:hidden ${
              open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
            }`}
            onClick={close}
          />

          {/* Drawer */}
          <div
            className={`fixed top-0 right-0 bottom-0 z-[120] w-[280px] max-w-[85vw] bg-[#08061e] border-l border-[rgba(80,60,200,0.3)] overflow-y-auto flex flex-col transition-transform duration-300 ease-out md:hidden ${
              open ? "translate-x-0 shadow-[-10px_0_40px_rgba(0,0,0,0.6)]" : "translate-x-full"
            }`}
          >
            {/* Close button */}
            <div className="flex justify-end p-[16px]">
              <button
                onClick={close}
                className="text-[rgba(180,170,220,0.7)] hover:text-white text-[24px] leading-none bg-transparent border-none cursor-pointer p-[8px]"
                aria-label="Fermer"
              >
                ✕
              </button>
            </div>

            {/* Nav links */}
            <nav className="flex flex-col px-[24px] gap-[4px] flex-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={close}
                  className="py-[14px] text-[14px] font-bold uppercase tracking-[0.12em] text-[rgba(200,190,255,0.85)] no-underline border-b border-[rgba(80,60,200,0.15)] transition-colors duration-150 hover:text-white"
                >
                  {link.label}
                </Link>
              ))}

              <Link
                href="/calendrier"
                onClick={close}
                className="mt-[16px] py-[14px] px-[20px] bg-[#3b2fb5] hover:bg-[#4c3dd4] rounded-[8px] text-white text-[13px] font-bold uppercase tracking-[0.12em] no-underline text-center transition-colors duration-150"
              >
                Réserver
              </Link>
            </nav>

            {/* Socials */}
            <div className="px-[24px] py-[28px] border-t border-[rgba(80,60,200,0.15)]">
              <SocialLinks className="flex" onNavigate={close} />
            </div>
          </div>
        </>,
        document.body
      )}
    </>
  );
}
