// Copies files uploaded before storage moved into MySQL (the STORAGE_DIR folder on this computer)
// into the stored_files table, so they also show on the live site. Safe to run more than once:
// files already in the database are skipped.
//   npm run storage:import
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { getDbConfig } from "./lib/db.mjs";
import mysql from "mysql2/promise";

const MIME = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp", avif: "image/avif", pdf: "application/pdf", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
const storageDir = path.resolve(process.cwd(), process.env.STORAGE_DIR || "./storage");

async function* walk(dir) {
  let entries = [];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.isFile()) yield full;
  }
}

const db = await mysql.createConnection(getDbConfig());
let added = 0;
let skipped = 0;
for (const area of ["public", "private"]) {
  const base = path.join(storageDir, area);
  for await (const file of walk(base)) {
    const relative = path.relative(base, file).split(path.sep).join("/");
    const ext = path.extname(file).slice(1).toLowerCase();
    if (!MIME[ext]) continue;
    const data = await readFile(file);
    if (data.length > 16 * 1024 * 1024) {
      console.warn(`  skipped (too large): ${area}/${relative}`);
      continue;
    }
    const [result] = await db.execute(
      "INSERT IGNORE INTO stored_files (area, path, mime_type, size_bytes, data) VALUES (?, ?, ?, ?, ?)",
      [area, relative, MIME[ext], data.length, data]
    );
    if (result.affectedRows) {
      added++;
      console.log(`  added ${area}/${relative}`);
    } else skipped++;
  }
}
await db.end();
console.log(`Done. ${added} file(s) copied into the database, ${skipped} already there. (Looked in ${storageDir})`);
