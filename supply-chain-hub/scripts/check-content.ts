import { loadContent } from "../src/content/load";
import { KINDS, missingParts, verificationOf } from "../src/content/schema";

const { content, problems } = loadContent();
for (const p of problems) console.error(`✗ ${p}`);
console.log(Object.fromEntries(KINDS.map((k) => [k, content.items.filter((i) => i.kind === k).length])));
console.log(Object.fromEntries(["DRAFT", "SOURCE_PENDING", "VERIFIED"].map((v) => [v, content.items.filter((i) => verificationOf(i) === v).length])));
const linked = new Set(content.items.flatMap((i) => [...Object.values(i.rel).flat(), ...(Object.keys(i.rel).length ? [i.slug] : [])]));
const lonely = content.items.filter((i) => !linked.has(i.slug) && ["TERM", "KPI", "METHOD"].includes(i.kind));
if (lonely.length) console.log(`No graph links: ${lonely.map((i) => i.slug).join(", ")}`);
const drafts = content.items.filter((i) => missingParts(i).length);
if (drafts.length) console.log(`Drafts: ${drafts.map((i) => i.slug).join(", ")}`);
if (problems.length) process.exit(1);
