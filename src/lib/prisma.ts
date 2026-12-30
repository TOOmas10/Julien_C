import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

function createClient() {
  // Prisma (CLI) attend « mysql:// », le pilote « mariadb:// » : même base.
  const url = new URL(process.env.DATABASE_URL!.replace(/^mysql:/, "mariadb:"));
  // Hébergement mutualisé : peu de connexions simultanées par processus.
  if (!url.searchParams.has("connectionLimit")) url.searchParams.set("connectionLimit", "5");
  return new PrismaClient({ adapter: new PrismaMariaDb(url.toString()) });
}

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
