(function () {
  "use strict";
  const { apis, people, checked, build, fields } = window.FREEAPIS;
  const $ = (id) => document.getElementById(id);
  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const account = people[(Number(document.documentElement.dataset.page) || 1) - 1];
  const openApis = apis.filter((a) => a.open);
  apis.forEach((a) => { a.id = a.name.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); });

  const follow = "https://x.com/intent/follow?screen_name=" + account;
  document.querySelectorAll("[data-account]").forEach((n) => { n.textContent = "@" + account; if (n.tagName === "A") n.href = follow; });
  document.querySelector(".follow").href = follow;
  document.querySelectorAll("[data-total]").forEach((n) => { n.textContent = apis.length; });
  document.querySelectorAll("[data-open]").forEach((n) => { n.textContent = openApis.length; });
  $("checked").textContent = checked;

  let toastTimer;
  function toast(text) { $("toast").textContent = text; $("toast").classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").classList.remove("on"), 1800); }
  async function copy(text, said) { try { await navigator.clipboard.writeText(text); toast(said); } catch { toast("Your browser blocked copying"); } }
  const copyPath = (path) => copy(path, "Copied " + path);

  // Makes one call. Resolves to { ok, status, ms, size, json | text | blob } or { error }.
  async function call(url) {
    const start = performance.now();
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000), credentials: "omit", referrerPolicy: "no-referrer" });
      const blob = await res.blob(), out = { ok: res.ok, status: res.status, ms: Math.round(performance.now() - start), size: blob.size };
      if (blob.type.startsWith("image/")) return { ...out, blob };
      const text = await blob.text();
      try { return { ...out, json: JSON.parse(text) }; } catch { return { ...out, text }; }
    } catch { return { error: true }; }
  }
  const size = (n) => n < 1024 ? n + " B" : (n / 1024).toFixed(1) + " KB";
  function report(node, r) {
    node.className = "status " + (r.ok ? "ok" : "bad");
    node.textContent = r.error ? "No reply. Check the values, or the API may be down." : r.ok ? `${r.status} OK, ${r.ms} ms, ${size(r.size)}`
      : r.status === 429 ? "429: too many calls. Wait a minute and try again." : r.status === 404 ? "404: nothing found for these values." : `${r.status}: the API returned an error.`;
  }

  /* Front page: every name, but tapping one leads to the unlock steps */
  $("names").append(...[...new Set(apis.map((a) => a.cat))].map((c) => el("div", {}, el("h3", { textContent: c }),
    ...apis.filter((a) => a.cat === c).map((a) => el("button", { type: "button", onclick: () => need() }, a.name)))));

  /* List */
  const state = { q: "", cat: "All", openOnly: false };
  const cats = [...new Set(["Fun", "Space", ...apis.map((a) => a.cat)])];
  for (const c of ["All", ...cats]) $("cat").append(el("option", { value: c, textContent: c === "All" ? "All categories" : `${c} (${apis.filter((a) => a.cat === c).length})` }));
  const rows = new Map(apis.map((a) => [a, el("button", { type: "button", className: "row", onclick: () => pick(a, true) },
    el("span", { className: "name", textContent: a.name }), el("span", { className: "what", textContent: a.what }), a.open ? "" : el("span", { className: "tag", textContent: "Free key" }))]));
  function drawList() {
    const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = apis.filter((a) => (state.cat === "All" || a.cat === state.cat) && (!state.openOnly || a.open) && words.every((w) => `${a.name} ${a.cat} ${a.what}`.toLowerCase().includes(w)));
    $("list").replaceChildren(...cats.flatMap((c) => { const g = hits.filter((a) => a.cat === c); return g.length ? [el("h2", { textContent: c }), ...g.map((a) => rows.get(a))] : []; }));
    if (!hits.length) $("list").append(el("p", { className: "none", textContent: "No API matches. " }), el("button", { className: "text", type: "button", textContent: "Clear filters", onclick: () => { Object.assign(state, { q: "", cat: "All", openOnly: false }); $("q").value = ""; $("cat").value = "All"; $("openOnly").checked = false; drawList(); } }));
    $("count").textContent = hits.length === 1 ? "1 API" : hits.length + " APIs";
  }
  $("q").addEventListener("input", (e) => { state.q = e.target.value; drawList(); });
  $("cat").addEventListener("change", (e) => { state.cat = e.target.value; drawList(); });
  $("openOnly").addEventListener("change", (e) => { state.openOnly = e.target.checked; drawList(); });
  $("random").addEventListener("click", () => { let a; do a = openApis[Math.floor(Math.random() * openApis.length)]; while (a === now); pick(a, true); });

  /* Playground */
  let now = null, reply = null, runId = 0, lang = "JavaScript", blobUrl = "";
  const FIXED = new Set(["origin", "format", "formatted"]);
  const label = (k) => { const t = k.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/\.exact$/, "").toLowerCase(); return { q: "Search", s: "Search", l: "Language", hex: "Colour (hex)", ip: "IP address", cve: "CVE number", lat: "Latitude", lng: "Longitude", vs_currencies: "Currencies" }[k] || t[0].toUpperCase() + t.slice(1); };
  const values = () => Object.fromEntries([...$("params").querySelectorAll("input")].map((i) => [i.name, i.value.trim() || i.defaultValue]));
  const url = () => build(now.template, values());

  const CODE = {
    JavaScript: (u) => `const res = await fetch(${JSON.stringify(u)});\nconst data = await res.json();\nconsole.log(data);`,
    Python: (u) => `import requests\n\ndata = requests.get(${JSON.stringify(u)}).json()\nprint(data)`,
    curl: (u) => `curl "${u.replace(/\$/g, "\\$")}"`,
    "AI prompt": (u) => {
      const sample = reply && "json" in reply ? JSON.stringify(reply.json, null, 2) : "";
      return `Build a small, good-looking web page that uses ${now.name} (${now.what}).\n\nCall this URL with GET. No API key is needed:\n${u}\n\nLet the user change: ${fields(now.template).filter((f) => !FIXED.has(f.key)).map((f) => label(f.key).toLowerCase()).join(", ") || "nothing, just add a refresh button"}.\nShow loading and error states. Use plain HTML, CSS and JavaScript in one file.\nDocs: ${now.docs}${sample ? "\n\nSample reply:\n" + sample.slice(0, 1500) + (sample.length > 1500 ? "\n… (shortened)" : "") : ""}`;
    }
  };
  function drawCode() {
    const u = url(), picture = reply && reply.blob;
    $("code").textContent = picture && lang !== "AI prompt" && lang !== "curl" ? `<img src="${u.replace(/&/g, "&amp;")}" alt="">` : picture && lang === "curl" ? `curl -o image "${u}"` : CODE[lang](u);
    $("langs").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.textContent === lang));
  }
  for (const l of Object.keys(CODE)) $("langs").append(el("button", { type: "button", textContent: l, onclick: () => { lang = l; drawCode(); } }));
  $("copyCode").addEventListener("click", () => copy($("code").textContent, lang === "AI prompt" ? "Prompt copied. Paste it into any AI chat." : lang + " code copied"));

  function drawReply() {
    const has = reply && "json" in reply;
    $("jsonTools").hidden = !has; $("media").replaceChildren();
    if (blobUrl) { URL.revokeObjectURL(blobUrl); blobUrl = ""; }
    if (!reply || reply.error) return $("tree").replaceChildren();
    if (reply.blob) { blobUrl = URL.createObjectURL(reply.blob); $("tree").replaceChildren(el("img", { className: "result", src: blobUrl, alt: "Image from " + now.name })); return; }
    if (!has) { $("tree").replaceChildren(el("pre", { textContent: reply.text.slice(0, 3000) })); return; }
    drawTree();
    const m = JSONVIEW.media(reply.json);
    m.images.slice(0, 6).forEach((src) => $("media").append(el("img", { src, alt: "Image found in the reply", loading: "lazy", onerror: (e) => e.target.remove() })));
    m.audio.slice(0, 2).forEach((src) => $("media").append(el("audio", { src, controls: true, preload: "none" })));
  }
  function drawTree() {
    if ($("rawBtn").getAttribute("aria-pressed") === "true") { const t = JSON.stringify(reply.json, null, 2); $("tree").replaceChildren(el("pre", { textContent: t.length > 60000 ? t.slice(0, 60000) + "\n… shortened. Use Copy JSON for all of it." : t })); }
    else JSONVIEW.draw($("tree"), reply.json, { filter: $("find").value, onPath: copyPath });
  }
  $("find").addEventListener("input", () => { $("rawBtn").setAttribute("aria-pressed", "false"); drawTree(); });
  $("rawBtn").addEventListener("click", (e) => { e.currentTarget.setAttribute("aria-pressed", e.currentTarget.getAttribute("aria-pressed") !== "true"); drawTree(); });
  $("copyJson").addEventListener("click", () => copy(JSON.stringify(reply.json, null, 2), "JSON copied"));
  $("saveJson").addEventListener("click", () => { const u = URL.createObjectURL(new Blob([JSON.stringify(reply.json, null, 2)], { type: "application/json" })); el("a", { href: u, download: now.id + ".json" }).click(); setTimeout(() => URL.revokeObjectURL(u), 1000); });

  async function send() {
    const mine = ++runId;
    $("status").className = "status"; $("status").textContent = "Calling…"; $("send").disabled = true; $("find").value = "";
    const r = await call(url());
    if (mine !== runId) return;
    $("send").disabled = false; reply = r; report($("status"), r); drawReply(); drawCode();
  }
  $("form").addEventListener("submit", (e) => { e.preventDefault(); send(); });
  $("params").addEventListener("input", () => { $("url").textContent = url(); drawCode(); });

  function pick(a, byUser) {
    rows.forEach((n, x) => { if (x === a) n.setAttribute("aria-current", "true"); else n.removeAttribute("aria-current"); });
    now = a; reply = null; runId++;
    $("name").textContent = a.name; $("what").textContent = a.what; $("docs").href = a.docs;
    $("docs").textContent = a.open ? "Docs" : "Official limits";
    $("form").hidden = $("answer").hidden = $("codeBox").hidden = !a.open; $("keyBox").hidden = a.open;
    if (byUser) { history.replaceState(null, "", "#" + a.id); $("board").classList.add("picked"); if (matchMedia("(max-width:900px)").matches) $("board").scrollIntoView(); }
    if (!a.open) { $("limit").textContent = a.limit; $("card").textContent = a.card; $("getKey").href = a.key; return; }
    const list = fields(a.template).filter((f) => !FIXED.has(f.key));
    $("params").replaceChildren(...list.map((f) => { const i = el("input", { name: f.key, autocomplete: "off", spellcheck: false }); i.defaultValue = f.value; return el("label", {}, el("span", { textContent: label(f.key) }), i); }));
    $("url").textContent = url(); drawReply(); drawCode();
    const web = a.url.startsWith("https:");
    $("send").hidden = !web;
    if (web) send(); else { $("status").className = "status"; $("status").textContent = "This API has no https, so browsers can't call it. Use the code on your server."; }
  }
  $("back").addEventListener("click", () => { $("board").classList.remove("picked"); history.replaceState(null, "", location.pathname + location.search); $("board").scrollIntoView(); });

  function share(e) {
    const one = e.currentTarget.id === "shareApi";
    const text = one ? `Found a free API: ${now.name}. ${now.what}.${now.open ? " No key, no signup." : ""}\n\nTry it live here:` : `${apis.length} free APIs with a live JSON playground. ${openApis.length} need no key and no signup.\n\nTry them here:`;
    window.open("https://x.com/intent/post?" + new URLSearchParams({ text, url: location.origin + location.pathname + (one ? "#" + now.id : "") }), "_blank", "noopener");
  }
  $("share").addEventListener("click", share); $("shareApi").addEventListener("click", share);

  const linked = () => apis.find((a) => "#" + a.id === location.hash);
  let unlocked = false;
  function show(view) {
    dispatchEvent(new Event("viewchange"));
    $("board").hidden = view !== "play"; $("ideas").hidden = view !== "ideas";
    document.querySelectorAll("#views button").forEach((n) => n.setAttribute("aria-pressed", n.dataset.view === view));
  }
  document.querySelectorAll("#views button").forEach((n) => n.addEventListener("click", () => { show(n.dataset.view); scrollTo(0, 0); }));
  // Runs fn if the list is unlocked, otherwise points at the steps.
  function need(fn) {
    if (unlocked) return fn();
    $("gate").scrollIntoView({ block: "center" }); toast("Do the three steps to unlock this");
    ($("post").disabled ? $("gateFollow") : $("post")).focus({ preventScroll: true });
  }
  window.BOARD = {
    need, copy,
    go(id) { show("play"); pick(apis.find((a) => a.id === id), true); scrollTo(0, 0); },
    // gate.js calls this once the steps are done, or were done before.
    open() {
      unlocked = true; $("intro").hidden = $("all").hidden = true; $("views").hidden = false; show("play");
      drawList();
      const a = linked(); pick(a || apis.find((x) => x.id === "pokeapi"), Boolean(a));
    }
  };
  addEventListener("hashchange", () => { const a = linked(); if (a && unlocked && a !== now) (show("play"), pick(a, true)); });
})();
