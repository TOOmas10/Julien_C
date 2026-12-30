import { prisma } from "./prisma";

/** Dates déjà prises (format AAAA-MM-JJ). Toujours lues en direct : pas de cache. */
export async function getReservedDates(): Promise<string[]> {
  const rows = await prisma.demandeResa.findMany({ select: { date: true } });
  return rows.map((r) => r.date.toISOString().split("T")[0]);
}

/** Types de prestation proposés dans le formulaire de réservation. */
export async function getPrestations() {
  return prisma.prestation.findMany({ select: { id: true, type: true } });
}
