// À lancer UNE FOIS sur o2switch, après « prisma migrate deploy ».
// Importe migration-data/ dans la base MySQL et copie les photos dans UPLOAD_DIR.
import "dotenv/config";
import { cp, mkdir, readFile } from "node:fs/promises";
import mariadb from "mariadb";

const data = JSON.parse(await readFile("migration-data/data.json", "utf8"));
const db = await mariadb.createConnection(process.env.DATABASE_URL.replace(/^mysql:/, "mariadb:"));
try {
  const [{ n }] = await db.query("SELECT COUNT(*) AS n FROM `User`");
  if (Number(n) > 0) throw new Error("La base contient déjà des comptes : import annulé, rien n'a été modifié.");

  await db.beginTransaction();
  for (const [table, rows] of Object.entries(data)) {
    if (rows.length === 0) continue;
    const cols = Object.keys(rows[0]);
    // IGNORE seulement pour les listes fixes, déjà créées par un éventuel seed.
    const verb = ["Role", "Prestation", "Etat"].includes(table) ? "INSERT IGNORE" : "INSERT";
    await db.batch(
      `${verb} INTO \`${table}\` (${cols.map((c) => `\`${c}\``).join(",")}) VALUES (${cols.map(() => "?").join(",")})`,
      rows.map((r) => cols.map((c) => r[c])),
    );
    console.log(`${table} : ${rows.length}`);
  }
  await db.commit();
} catch (err) {
  await db.rollback();
  throw err;
} finally {
  await db.end();
}

const dir = process.env.UPLOAD_DIR || "uploads";
await mkdir(dir, { recursive: true });
await cp("migration-data/photos", dir, { recursive: true });
console.log(`Photos copiées dans ${dir}`);
