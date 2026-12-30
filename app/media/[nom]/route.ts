import { readPhoto } from "@/lib/photo-storage";

export async function GET(_req: Request, { params }: { params: Promise<{ nom: string }> }) {
  const photo = await readPhoto((await params).nom);
  if (!photo) return new Response("Photo introuvable", { status: 404 });
  return new Response(new Uint8Array(photo.data), {
    headers: {
      "Content-Type": photo.type,
      // Le nom d'une photo est unique et son contenu ne change jamais.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
