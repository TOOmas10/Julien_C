import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { addSoiree } from "@/lib/actions/soirees";
import Form from "next/form";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { inputClass, titleClass } from "@/lib/form-classes";

export const metadata: Metadata = {
  title: "Ajouter une soirée",
  robots: { index: false, follow: false },
};

const buttonClass =
  "w-[78%] py-[10px] border-none rounded-lg text-white text-[12px] font-bold tracking-[0.1em] uppercase cursor-pointer block mx-auto mt-[8px] transition-[background] duration-[150ms] h-auto";

export default async function AjouterSoireePage() {
  const session = await getSession();
  if (!session || session.user.roleId !== 2) redirect("/");

  return (
    <main className="flex justify-center items-center min-h-screen bg-[linear-gradient(160deg,#0a0a14_0%,#0d0a2e_50%,#0a0a14_100%)]">
      <div className="w-[360px] rounded-[18px] overflow-hidden relative border border-[rgba(80,60,200,0.4)] shadow-[0_0_60px_rgba(40,20,180,0.2),0_0_0_1px_rgba(100,80,255,0.08)] bg-[rgba(10,8,40,0.95)] pb-[24px]">
        <Form action={addSoiree} className="flex flex-col">
          <p className={titleClass}>Ajouter une soirée</p>

          <Input
            className={inputClass}
            type="text"
            name="titre"
            placeholder="Titre"
            required
          />
          <Input
            className={inputClass}
            type="datetime-local"
            name="date"
            required
          />
          <Input
            className={inputClass}
            type="text"
            name="lieu"
            placeholder="Lieu"
            required
          />
          <Input
            className={inputClass}
            type="text"
            name="ville"
            placeholder="Ville"
            required
          />
          <Textarea
            name="description"
            placeholder="Description (optionnelle)"
            className={`${inputClass} resize-y min-h-[80px] py-[9px]`}
          />

          <Button
            type="submit"
            className={`${buttonClass} bg-[#3b2fb5] hover:bg-[#4c3dd4] mt-[14px]`}
          >
            Créer la soirée
          </Button>
          <Link
            href="/a-venir"
            className={`${buttonClass} bg-[rgba(80,80,100,0.5)] hover:bg-[rgba(100,100,120,0.6)] text-center no-underline`}
          >
            Annuler
          </Link>
        </Form>
      </div>
    </main>
  );
}
