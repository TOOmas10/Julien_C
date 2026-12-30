// À lancer UNE FOIS sur le Mac, avec l'ancien .env (DIRECT_URL + BLOB_READ_WRITE_TOKEN).
// Lit l'ancienne base et les photos (aucune modification) et écrit migration-data/.
import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";
import { list } from "@vercel/blob";

const OUT = "migration-data";
// Sessions exclues : les visiteurs devront simplement se reconnecter.
const TABLES = ["Role", "Prestation", "Etat", "User", "Account", "Verification", "DemandeResa", "Reservation", "Avis", "Soiree"];

const url = process.env.OLD_DATABASE_URL ?? process.env.DIRECT_URL;
if (!url) throw new Error("DIRECT_URL (ancienne base) est absent du .env");

await mkdir(path.join(OUT, "photos"), { recursive: true, mode: 0o700 });

// Dates gardées en texte brut : aucun décalage de fuseau horaire.
const types = { getTypeParser: (oid, format) => (oid === 1114 ? (v) => v : pg.types.getTypeParser(oid, format)) };
const db = new pg.Client({ connectionString: url, types });
await db.connect();
const data = {};
try {
  await db.query("BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY");
  for (const t of TABLES) {
    data[t] = (await db.query(`SELECT * FROM "${t}"`)).rows;
    console.log(`${t} : ${data[t].length}`);
  }
  await db.query("COMMIT");
} finally {
  await db.end();
}
await writeFile(path.join(OUT, "data.json"), JSON.stringify(data), { mode: 0o600 });

if (process.env.BLOB_READ_WRITE_TOKEN) {
  let cursor;
  let n = 0;
  do {
    const page = await list({ prefix: "gallery/", cursor });
    for (const b of page.blobs) {
      const res = await fetch(b.url);
      if (!res.ok) throw new Error(`Photo ${b.pathname} : HTTP ${res.status}`);
      const base = path.basename(b.pathname);
      const ext = path.extname(base).toLowerCase();
      const name = path.basename(base, path.extname(base)).replace(/[^A-Za-z0-9_-]/g, "_") + ext;
      if (!/\.(jpg|jpeg|png|webp|gif)$/.test(name)) {
        console.warn(`Ignorée (format non géré) : ${b.pathname}`);
        continue;
      }
      await writeFile(path.join(OUT, "photos", name), Buffer.from(await res.arrayBuffer()), { flag: "w" });
      n++;
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  console.log(`Photos : ${n}`);
} else {
  console.warn("BLOB_READ_WRITE_TOKEN absent : photos non exportées.");
}
console.log(`Terminé → ${OUT}/ (données personnelles : à supprimer après la migration)`);
