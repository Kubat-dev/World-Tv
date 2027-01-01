/** npm run db:export [folder]: writes the database as content files (default: content-export/). */
import "dotenv/config";
import { exportContent } from "../src/content/export";
import { db } from "../src/lib/db";

const folder = process.argv[2] ?? "content-export";
console.log(`${await exportContent(folder)} entries written to ${folder}/`);
await db.$disconnect();
