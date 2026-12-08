"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

/**
 * Bandeau affiché quand on arrive sur l'accueil avec ?auth_error=1
 * (redirection depuis une page réservée aux membres).
 * Lu côté navigateur pour que la page d'accueil reste statique.
 */
export default function AuthErrorBanner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const show = searchParams.has("auth_error");

  useEffect(() => {
    if (!show) return;
    const timer = setTimeout(() => router.replace("/", { scroll: false }), 6000);
    return () => clearTimeout(timer);
  }, [router, show]);

  if (!show) return null;

  return (
    <div
      role="alert"
      className="fixed top-[80px] left-[16px] right-[16px] mx-auto max-w-[440px] md:max-w-fit z-[105] bg-[#0c0930] border border-[rgba(220,50,80,0.7)] rounded-[14px] shadow-[0_12px_40px_rgba(0,0,0,0.75),0_0_30px_rgba(180,30,60,0.25)] p-[20px] md:py-[14px] md:px-[24px] flex flex-col md:flex-row items-center gap-[12px] text-center md:text-left animate-[fadeOut_6s_ease-in-out_forwards]"
    >
      <span aria-hidden="true" className="text-[28px] md:text-[18px] leading-none">🔒</span>
      <p className="m-0 text-[16px] md:text-[14px] font-semibold leading-[1.45] tracking-[0.02em] text-[#ff8a9b]">
        Vous devez être connecté pour accéder à cette page.
      </p>
      <Link
        href="/login"
        className="w-full md:w-auto text-white no-underline font-bold py-[12px] md:py-[5px] px-[14px] bg-[#3b2fb5] rounded-[8px] md:rounded-[6px] text-[13px] md:text-[12px] tracking-[0.08em] uppercase text-center transition-[background] duration-[150ms] hover:bg-[#4c3dd4] shrink-0"
      >
        Se connecter
      </Link>
    </div>
  );
}
