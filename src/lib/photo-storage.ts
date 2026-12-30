import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Photos de la galerie, stockées sur le disque du serveur dans UPLOAD_DIR
 * (à placer hors du dossier du projet pour survivre aux mises à jour)
 * et servies par app/media/[nom]/route.ts.
 */
const uploadDir = () =>
  process.env.UPLOAD_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), "uploads");

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const TYPE_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

// Nom simple, sans « / » ni « .. » : impossible de sortir du dossier.
const SAFE_NAME = /^[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp|gif)$/;

const isMissing = (err: unknown) => (err as NodeJS.ErrnoException).code === "ENOENT";

export async function listPhotos(): Promise<string[]> {
  try {
    const names = await readdir(uploadDir());
    return names.filter((n) => SAFE_NAME.test(n)).sort().map((n) => `/media/${n}`);
  } catch (err) {
    if (!isMissing(err)) console.error("[photos] lecture impossible :", err);
    return [];
  }
}

/** Renvoie false si le format n'est pas accepté. */
export async function savePhoto(file: File): Promise<boolean> {
  const ext = EXT_BY_TYPE[file.type];
  if (!ext) return false;
  await mkdir(uploadDir(), { recursive: true });
  const name = `photo_${Date.now()}_${randomUUID().slice(0, 8)}.${ext}`;
  await writeFile(path.join(uploadDir(), name), Buffer.from(await file.arrayBuffer()));
  return true;
}

export async function readPhoto(name: string) {
  if (!SAFE_NAME.test(name)) return null;
  try {
    const data = await readFile(path.join(uploadDir(), name));
    return { data, type: TYPE_BY_EXT[name.split(".").pop()!] };
  } catch (err) {
    if (isMissing(err)) return null;
    throw err;
  }
}

export async function deletePhotoFile(url: string) {
  const name = url.replace(/^\/media\//, "");
  if (!SAFE_NAME.test(name)) return;
  try {
    await unlink(path.join(uploadDir(), name));
  } catch (err) {
    if (!isMissing(err)) console.error("[photos] suppression impossible :", err);
  }
}
