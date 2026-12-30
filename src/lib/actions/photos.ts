"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { deletePhotoFile, savePhoto } from "@/lib/photo-storage";
import { revalidatePath } from "next/cache";

type UploadState = { error?: string; success?: string } | undefined;

export async function uploadPhoto(
  _prev: UploadState,
  formData: FormData
): Promise<UploadState> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.roleId !== 2) return { error: "Non autorisé" };

  const file = formData.get("photo") as File | null;
  if (!file || file.size === 0) return { error: "Aucun fichier sélectionné." };

  if (file.size > 5 * 1024 * 1024)
    return { error: "Fichier trop lourd (5 Mo maximum)." };

  try {
    if (!(await savePhoto(file)))
      return { error: "Format non autorisé. Utilisez JPG, PNG, WEBP ou GIF." };
  } catch (err) {
    console.error("[photos] enregistrement impossible :", err);
    return { error: "L'enregistrement de la photo a échoué. Réessayez." };
  }

  revalidatePath("/photos");
  return { success: "Photo ajoutée avec succès." };
}

export async function deletePhoto(url: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || session.user.roleId !== 2) return;

  await deletePhotoFile(url);

  revalidatePath("/photos");
}
