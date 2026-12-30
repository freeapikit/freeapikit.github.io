(function () {
  const { apis, people, checked } = window.FREEAPIS;
  const $ = (s) => document.querySelector(s);
  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const account = people[(Number(document.documentElement.dataset.page) || 1) - 1];
  const state = { q: "", cat: "All", openOnly: false };

  const follow = "https://x.com/intent/follow?screen_name=" + account;
  document.querySelectorAll("[data-account]").forEach((n) => { n.textContent = "@" + account; if (n.tagName === "A") n.href = follow; });
  $(".follow").href = follow;
  document.querySelectorAll("[data-total]").forEach((n) => { n.textContent = apis.length; });
  $("#openCount").textContent = apis.filter((a) => a.open).length;
  $("#checked").textContent = checked;

  const snippets = (url) => ({
    curl: `curl "${url.replace(/\$/g, "\\$")}"`,
    JavaScript: `const res = await fetch(${JSON.stringify(url)});\nconst data = await res.json();\nconsole.log(data);`,
    Python: `import requests\n\nres = requests.get(${JSON.stringify(url)})\nprint(res.json())`
  });
  const imageSnippets = (url) => ({ HTML: `<img src="${url.replace(/&/g, "&amp;")}" alt="">`, curl: `curl -o image "${url}"` });
  const isImage = (url) => /dicebear|qrserver/.test(url);

  async function copy(text, button) {
    const label = button.textContent;
    try { await navigator.clipboard.writeText(text); button.textContent = "Copied"; }
    catch { button.textContent = "Select and copy"; }
    setTimeout(() => { button.textContent = label; }, 1500);
  }

  // API replies are only ever shown as text or as an image, never as HTML.
  async function run(api, status, out) {
    status.className = "status"; status.textContent = "Calling…"; out.replaceChildren();
    const start = performance.now();
    try {
      const res = await fetch(api.url, { signal: AbortSignal.timeout(15000), credentials: "omit", referrerPolicy: "no-referrer" });
      const ms = Math.round(performance.now() - start);
      if ((res.headers.get("content-type") || "").startsWith("image/")) {
        const src = URL.createObjectURL(await res.blob());
        out.append(el("img", { src, alt: "Image returned by " + api.name, onload: () => URL.revokeObjectURL(src) }));
      } else {
        const raw = await res.text(); let text = raw;
        try { text = JSON.stringify(JSON.parse(raw), null, 2); } catch {}
        out.textContent = text.length > 3000 ? text.slice(0, 3000) + "\n… cut short here" : text;
      }
      status.classList.add(res.ok ? "ok" : "bad");
      status.textContent = res.ok ? `${res.status} OK in ${ms} ms` : res.status === 429 ? "429: too many calls. Wait a minute and try again." : `${res.status}: the API returned an error.`;
    } catch {
      status.classList.add("bad");
      status.textContent = "No reply. The API may be down or blocked on your network.";
    }
  }

  function details(api) {
    const box = el("div", { className: "details" });
    if (!api.open) {
      box.append(
        el("dl", {}, el("dt", { textContent: "Free limit" }), el("dd", { textContent: api.limit }), el("dt", { textContent: "Sign up" }), el("dd", { textContent: api.card })),
        el("div", { className: "actions" },
          el("a", { className: "btn", href: api.key, target: "_blank", rel: "noopener", textContent: "Get a free key" }),
          el("a", { href: api.docs, target: "_blank", rel: "noopener", textContent: "Official limits" })));
      return box;
    }
    const status = el("p", { className: "status" }); status.setAttribute("role", "status");
    const out = el("pre", { className: "out", tabIndex: 0 }); out.setAttribute("aria-label", "Response");
    const insecure = api.url.startsWith("http:");
    const actions = el("div", { className: "actions" });
    if (insecure) status.textContent = "This API has no https, so browsers can't call it from here. Use it from your server.";
    else actions.append(el("button", { className: "btn", type: "button", textContent: "Try it", onclick: () => run(api, status, out) }));
    actions.append(el("a", { href: api.docs, target: "_blank", rel: "noopener", textContent: "Docs" }));

    const code = isImage(api.url) ? imageSnippets(api.url) : snippets(api.url);
    const pre = el("pre", { className: "code", tabIndex: 0 });
    const tabs = el("div", { className: "tabs" });
    const show = (lang) => { pre.textContent = code[lang]; tabs.querySelectorAll("[aria-pressed]").forEach((b) => b.setAttribute("aria-pressed", b.textContent === lang)); };
    for (const lang of Object.keys(code)) { const b = el("button", { type: "button", textContent: lang, onclick: () => show(lang) }); b.setAttribute("aria-pressed", "false"); tabs.append(b); }
    tabs.append(el("button", { type: "button", className: "copy", textContent: "Copy", onclick: (e) => copy(pre.textContent, e.currentTarget) }));
    show(Object.keys(code)[0]);
    box.append(tabs, pre, actions, status, out);
    return box;
  }

  function row(api) {
    const node = el("details", { className: "api" },
      el("summary", {}, el("span", { className: "name", textContent: api.name }), el("span", { className: "what", textContent: api.what }),
        el("span", { className: "tag" + (api.open ? "" : " key"), textContent: api.open ? "No key" : "Free key" })));
    node.addEventListener("toggle", () => { if (node.open && !node.querySelector(".details")) node.append(details(api)); });
    node.api = api;
    return node;
  }
  const rows = apis.map(row);

  const cats = ["All", ...new Set(["AI", ...apis.map((a) => a.cat)])];
  for (const c of cats) {
    const b = el("button", { type: "button", textContent: c, onclick: () => { state.cat = c; draw(); } });
    b.append(el("span", { textContent: c === "All" ? apis.length : apis.filter((a) => a.cat === c).length }));
    b.dataset.cat = c; $("#cats").append(b);
  }

  function draw() {
    const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = rows.filter(({ api: a }) => (state.cat === "All" || a.cat === state.cat) && (!state.openOnly || a.open) && words.every((w) => `${a.name} ${a.cat} ${a.what}`.toLowerCase().includes(w)));
    const list = $("#list"); list.replaceChildren();
    for (const c of cats.slice(1)) {
      const group = hits.filter((r) => r.api.cat === c);
      if (group.length) list.append(el("section", {}, el("h2", { textContent: c }), el("div", { className: "rows" }, ...group)));
    }
    $("#count").textContent = hits.length === 1 ? "1 API" : hits.length + " APIs";
    $("#empty").hidden = hits.length > 0;
    document.querySelectorAll("#cats button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === state.cat));
  }
  $("#q").addEventListener("input", (e) => { state.q = e.target.value; draw(); });
  $("#openOnly").addEventListener("change", (e) => { state.openOnly = e.target.checked; draw(); });
  $("#clear").addEventListener("click", () => { Object.assign(state, { q: "", cat: "All", openOnly: false }); $("#q").value = ""; $("#openOnly").checked = false; draw(); $("#q").focus(); });

  // Hero: one real call, on request.
  const picks = ["ISS Tracker", "Open-Meteo Forecast", "JokeAPI", "Frankfurter", "Advice Slip", "Cat Facts", "npm Downloads", "CoinGecko"].map((n) => apis.find((a) => a.name === n));
  let turn = 0;
  function demo() { const a = picks[turn++ % picks.length]; $("#demoName").textContent = a.name; $("#demoUrl").textContent = "GET " + a.url; run(a, $("#demoStatus"), $("#demoOut")); }
  $("#demoBtn").addEventListener("click", demo);

  $("#share").addEventListener("click", () => {
    const text = `${apis.length} free APIs in one place. ${apis.filter((a) => a.open).length} need no key and no signup.\n\nYou can test them right on the page:`;
    window.open("https://x.com/intent/post?" + new URLSearchParams({ text, url: location.origin + location.pathname }), "_blank", "noopener");
  });
  draw(); demo();
})();
