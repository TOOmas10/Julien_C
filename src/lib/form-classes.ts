/** Classes Tailwind partagées par les formulaires et les listes. */

export const inputClass =
  "appearance-none w-[78%] bg-[rgba(255,255,255,0.05)] border border-[rgba(80,60,200,0.35)] rounded-lg text-[rgba(220,215,255,0.9)] text-[13px] py-[9px] px-[14px] outline-none flex mx-auto my-[6px] transition-[border-color] duration-[150ms] placeholder:text-[rgba(140,120,200,0.45)] focus:border-[rgba(120,100,255,0.6)]";

export const buttonClass =
  "w-[78%] py-[10px] border-none rounded-lg text-white text-[12px] font-bold tracking-[0.1em] uppercase cursor-pointer block mx-auto mt-[8px] transition-[background] duration-[150ms] disabled:opacity-50 disabled:cursor-not-allowed h-auto";

export const titleClass =
  "text-white text-[1.1em] font-black tracking-[0.15em] uppercase flex justify-center pt-[22px] pb-[14px] m-0";

/** Bouton rouge discret : supprimer une soirée, un avis, une réservation. */
export const deleteButtonClass =
  "px-[16px] py-[7px] bg-transparent border border-[rgba(200,40,70,0.35)] rounded-[7px] text-[rgba(255,100,120,0.75)] text-[12px] font-semibold tracking-[0.06em] uppercase cursor-pointer transition-all duration-150 hover:bg-[rgba(180,30,60,0.2)] hover:border-[rgba(220,50,80,0.6)] hover:text-[#ff6478] h-auto";
