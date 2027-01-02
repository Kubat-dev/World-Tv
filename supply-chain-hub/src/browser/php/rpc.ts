/** Calls the named functions in php/inc. Calls made together travel in one request. */
export const BASE = document.querySelector<HTMLMetaElement>('meta[name="hub-base"]')!.content;

type Waiting = { fn: string; args: unknown[]; done: (v: any) => void; fail: (e: Error) => void };
let queue: Waiting[] = [];
const DATES = new Set(["createdAt", "updatedAt", "verifiedAt"]);

export function call(fn: string, ...args: unknown[]): Promise<any> {
  return new Promise((done, fail) => {
    if (queue.push({ fn, args, done, fail }) === 1) setTimeout(send);
  });
}
async function send() {
  const batch = queue;
  queue = [];
  try {
    // The header cannot be set by a form on another site, so it proves that the call comes from these pages.
    const r = await fetch(`${BASE}/index.php?api`, { method: "POST", headers: { "Content-Type": "application/json", "X-Hub": "1" }, body: JSON.stringify(batch.map(({ fn, args }) => [fn, ...args])) });
    if (!r.ok) throw new Error(`The server answered ${r.status}`);
    const answers: { value?: unknown; error?: string }[] = JSON.parse(await r.text(), (k, v) => (DATES.has(k) && typeof v === "string" ? new Date(v) : v));
    batch.forEach((w, i) => { const a = answers[i]; if (!a || a.error) w.fail(new Error(a?.error ?? "No answer")); else w.done(a.value ?? null); });
  } catch (e) {
    batch.forEach((w) => w.fail(e as Error));
  }
}
