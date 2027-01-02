/**
 * Builds the PHP and MariaDB edition: php/dist, and the same as a zip to upload.
 * Everything it needs comes from content/ and src/, so no database is used.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { z } from "zod";
import { loadContent } from "../src/content/load";
import { category, item, source } from "../src/content/schema";
import { fold } from "../src/lib/text";
import { at, bundle, fontFaces, styles } from "./browser-bundle";

const { content, problems } = loadContent();
if (problems.length) throw new Error(problems.join("\n"));
const out = at("php/dist"), to = (p: string) => `${out}/${p}`;
rmSync(out, { recursive: true, force: true });
mkdirSync(to("assets"), { recursive: true });
for (const part of ["index.php", "install.php", ".htaccess", "inc", "setup", "OKUBENI.txt"]) cpSync(at(`php/${part}`), to(part), { recursive: true });

const js = await bundle("php", ["address", "items", "search", "admin", "admin-data", "auth"]);
const css = fontFaces((file, name) => { copyFileSync(file, to(`assets/${name}`)); return name; }) + await styles();
writeFileSync(to("assets/app.js"), js);
writeFileSync(to("assets/app.css"), css);
writeFileSync(to("assets/theme.js"), 'try{document.documentElement.dataset.theme=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch(e){}\n');
copyFileSync(at("src/app/icon.svg"), to("assets/icon.svg"));
writeFileSync(to("inc/build.php"), `<?php return '${createHash("sha256").update(js).update(css).digest("hex").slice(0, 10)}';\n`);

const schema = (s: z.ZodType) => z.toJSONSchema(s, { io: "output", unrepresentable: "any" });
writeFileSync(to("inc/schema.json"), JSON.stringify({ item: schema(item), category: schema(category), source: schema(source) }));
// Every accented letter that fold() changes, so that PHP needs no extension to do the same.
const letters: string[] = [];
for (const [from, until] of [[0xc0, 0x24f], [0x370, 0x3ff], [0x400, 0x4ff], [0x1e00, 0x1fff]] as const) {
  for (let c = from; c <= until; c++) {
    const letter = String.fromCodePoint(c).toLowerCase(), plain = fold(letter);
    if (/^\p{L}+$/u.test(letter) && plain && plain !== letter) letters.push(`'${letter}'=>'${plain}'`);
  }
}
writeFileSync(to("inc/fold.php"), `<?php return [${[...new Set(letters)].join(",")}];\n`);
// Comparisons last: they need both compared entries to exist.
const items = [...content.items].sort((a, b) => +(a.kind === "COMPARISON") - +(b.kind === "COMPARISON"));
writeFileSync(to("setup/content.json"), JSON.stringify({ ...content, items }));

const zip = at("php/supply-chain-hub-php.zip");
rmSync(zip, { force: true });
execFileSync("zip", ["-rqX", zip, "."], { cwd: out });
console.log(`php/dist and ${zip}: ${items.length} entries`);
