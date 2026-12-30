// Calls every open API like a browser would, and checks docs links.
import { createRequire } from "module";
const { apis } = createRequire(import.meta.url)("./apis.js");
const get = (u, h = {}) => fetch(u, { headers: h, signal: AbortSignal.timeout(25000) }).then(async (r) => ({ s: r.status, cors: r.headers.get("access-control-allow-origin"), b: await r.text() })).catch((e) => ({ s: 0, b: e.message }));
const jobs = apis.flatMap((a) => [["docs", a, a.docs], ...(a.open ? [["api", a, a.url]] : [["key", a, a.key]])]);
let bad = 0, i = 0;
await Promise.all(Array.from({ length: 16 }, async () => { while (i < jobs.length) { const [kind, a, u] = jobs[i++]; const r = await get(u, kind === "api" ? { Origin: "https://example.com" } : { "User-Agent": "Mozilla/5.0" }); if (r.s !== 200 || (kind === "api" && !r.cors)) { bad++; console.log(kind, a.name, r.s, kind === "api" ? "cors=" + r.cors : u); } } }));
console.log(`${jobs.length - bad} of ${jobs.length} fine`);
