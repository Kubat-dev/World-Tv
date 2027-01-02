/** Builds the site's pages into one script and one stylesheet that run without Next.js. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import tailwind from "@tailwindcss/postcss";
import { build, type Plugin } from "esbuild";
import postcss from "postcss";

export const at = (p: string) => resolve(import.meta.dirname, "..", p);
const nextImport = /^next\/(link|navigation)$/;

/** Swaps server-only modules for the edition's own and marks interactive components. */
const swap = (edition: string, modules: string[]): Plugin => ({
  name: "editions",
  setup(b) {
    b.onResolve({ filter: /generated\/prisma\/client$/ }, () => ({ path: "prisma", namespace: "empty" }));
    b.onLoad({ filter: /.*/, namespace: "empty" }, () => ({ contents: "export const Prisma = {}; export const db = {};" }));
    b.onResolve({ filter: nextImport }, () => ({ path: at("src/browser/next.tsx") }));
    b.onResolve({ filter: /^\.{0,2}@?\// }, ({ path, importer }) => {
      if (importer.includes("node_modules")) return;
      if (path === "./address" && modules.includes("address")) return { path: at(`src/browser/${edition}/address.ts`) };
      const name = /(?:^@\/|\/)lib\/([\w-]+)$/.exec(path)?.[1] ?? (importer.startsWith(at("src/lib/")) ? /^\.\/([\w-]+)$/.exec(path)?.[1] : undefined);
      // The stand-ins build on the real module of the same name.
      if (!name || (importer.startsWith(at(`src/browser/${edition}/`)) && path.startsWith("../../lib/"))) return;
      if (name === "db" && !modules.includes("db")) return { path: "db", namespace: "empty" };
      return modules.includes(name) ? { path: at(`src/browser/${edition}/${name}.ts`) } : undefined;
    });
    if (edition === "preview") b.onLoad({ filter: /src\/lib\/i18n\.ts$/ }, ({ path }) => ({
      // Typed values stay with the tab here, not in an address that can be sent to someone.
      contents: readFileSync(path, "utf8").replace("Inputs are kept in the page address.", "Inputs stay when you reload.").replace("Girdiler sayfa adresinde saklanır.", "Sayfa yenilenince girdiler kalır."), loader: "ts",
    }));
    b.onLoad({ filter: /src\/.*\.tsx$/ }, ({ path }) => {
      const code = readFileSync(path, "utf8"), isLink = path.endsWith("browser/next.tsx");
      if (!isLink && !code.startsWith('"use client"')) return;
      const names = isLink ? ["Link"] : [...code.matchAll(/^export (?:default )?function ([A-Z]\w*)/gm)].map((m) => m[1]);
      return { contents: `${code}\n${names.map((n) => `(${n} as any).client = true;`).join("\n")}`, loader: "tsx" };
    });
  },
});

export async function bundle(edition: "preview" | "php", modules: string[]): Promise<string> {
  const result = await build({
    entryPoints: [at(`src/browser/${edition}/main.tsx`)], bundle: true, minify: true, write: false, format: "iife", target: "es2022", jsx: "automatic", tsconfig: at("tsconfig.json"), plugins: [swap(edition, modules)], logLevel: "warning",
    inject: [at("src/browser/globals.ts")],
    define: { "process.env.NODE_ENV": '"production"', "location.search": "pageRoute.search", "location.pathname": "pageRoute.pathname", "history.replaceState": "pageRoute.replace" },
  });
  return result.outputFiles[0]!.text;
}
export const styles = async () => (await postcss([tailwind({ optimize: { minify: true } })]).process(readFileSync(at("src/app/globals.css")), { from: at("src/app/globals.css") })).css;

const RANGES = {
  latin: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD", "latin-ext": "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113",
};
/** `url` gives the address of a font file, or its content. */
export const fontFaces = (url: (file: string, name: string) => string) => Object.entries(RANGES).map(([set, range]) => {
  const name = `ibm-plex-sans-${set}.woff2`;
  return `@font-face{font-family:"IBM Plex Sans Variable";font-display:swap;font-weight:100 700;src:url(${url(at(`node_modules/@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-${set}-wght-normal.woff2`), name)}) format("woff2");unicode-range:${range}}`;
}).join("");
