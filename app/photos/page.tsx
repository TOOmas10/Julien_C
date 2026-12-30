import type { Metadata } from "next";
import { listPhotos } from "@/lib/photo-storage";
import Footer from "@/components/footer";
import PhotosClient from "./photos-client";
import HeaderAvis from "@/components/header-avis";

export const metadata: Metadata = {
  title: "Photos",
  description: "Galerie photos des soirées et événements de DJ Julien C.",
  alternates: { canonical: "/photos" },
};

// Rendue à chaque visite : le site est compilé sur le Mac, sans accès à la base
// ni aux photos du serveur (toutes deux locales au serveur, donc rapides à lire).
export const dynamic = "force-dynamic";

export default async function PhotosPage() {
  const photos = await listPhotos();

  return (
    <>
      <HeaderAvis />
      <main className="min-h-screen bg-[linear-gradient(160deg,#0a0a14_0%,#0d0a2e_50%,#0a0a14_100%)] pt-[80px] px-[16px] md:px-[24px] pb-[60px]">
        <div className="max-w-[1100px] mx-auto pt-[20px]">
          <PhotosClient photos={photos} />
        </div>
      </main>
      <Footer />
    </>
  );
}
