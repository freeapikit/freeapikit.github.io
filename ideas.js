/* Six small live apps, each made with one free API, with a prompt to build your own.
   Replies are only added as text, or as an https image/audio source. */
(function () {
  "use strict";
  const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const safe = (u) => typeof u === "string" && u.startsWith("https://") ? u : "";
  const short = (n) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
  async function get(url) {
    const res = await fetch(url, { signal: AbortSignal.timeout(15000), credentials: "omit", referrerPolicy: "no-referrer" });
    if (!res.ok) throw new Error(res.status === 404 ? "missing" : "down");
    return res.json();
  }
  // rows: [{ name, value, text, note }], longest bar = highest value
  function bars(rows) {
    const max = Math.max(...rows.map((r) => r.value), 1);
    return el("div", { className: "bars" }, ...rows.map((r) => {
      const fill = el("i"); fill.style.width = Math.max(2, r.value / max * 100) + "%";
      return el("div", { className: "barrow" }, el("span", { textContent: r.name }), el("span", { className: "track" }, fill), el("b", { textContent: r.text }), r.note ? el("small", { textContent: r.note }) : "");
    }));
  }
  const CITIES = [["Delhi", 28.61, 77.21], ["Mumbai", 19.08, 72.88], ["Bengaluru", 12.97, 77.59], ["London", 51.51, -0.13], ["New York", 40.71, -74.01], ["Tokyo", 35.68, 139.69]];
  const airUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${CITIES.map((c) => c[1])}&longitude=${CITIES.map((c) => c[2])}&current=us_aqi,pm2_5`;
  const level = (n) => n <= 50 ? "Good" : n <= 100 ? "Moderate" : n <= 150 ? "Unhealthy for some" : n <= 200 ? "Unhealthy" : n <= 300 ? "Very unhealthy" : "Hazardous";
  const END = "\n\nShow loading, empty and error states. Make it work well on phones. Use plain HTML, CSS and JavaScript in one file. No API key is needed.";

  const IDEAS = [
    { title: "Which city has the worst air right now?", text: "Six cities, compared live.", api: "open-meteo-air-quality",
      async run() {
        const data = await get(airUrl);
        return bars(data.map((d, i) => ({ name: CITIES[i][0], value: d.current.us_aqi ?? 0, text: d.current.us_aqi === null ? "No data" : "AQI " + d.current.us_aqi, note: d.current.us_aqi === null ? "" : level(d.current.us_aqi) })).sort((a, b) => b.value - a.value));
      },
      prompt: `Build a web page that ranks cities by live air quality.\n\nCall this URL. It returns one object per city, in the same order as the coordinates:\n${airUrl}\nThe cities are ${CITIES.map((c) => c[0]).join(", ")}. Use current.us_aqi for the score and current.pm2_5 as a detail.\n\nShow the worst city first, with a bar and a plain label (Good, Moderate, Unhealthy). Let me add a city by name using:\nhttps://geocoding-api.open-meteo.com/v1/search?name=Pune&count=1` + END },
    { title: "Find any song and play 30 seconds.", text: "Covers and previews from the iTunes catalogue.", api: "itunes-search", input: ["Song or artist", "arijit singh"],
      async run(v) {
        const { results } = await get("https://itunes.apple.com/search?entity=song&limit=6&term=" + encodeURIComponent(v));
        if (!results.length) throw new Error("missing");
        const audio = new Audio(); let on = null;
        const stop = () => { if (on) { on.classList.remove("on"); on.setAttribute("aria-pressed", "false"); } on = null; };
        audio.onended = stop;
        const box = el("div", { className: "songs" }, ...results.map((s) => {
          const b = el("button", { type: "button", onclick() { const same = on === b; stop(); audio.pause(); if (same || !safe(s.previewUrl)) return; audio.src = s.previewUrl; audio.play().catch(stop); on = b; b.classList.add("on"); b.setAttribute("aria-pressed", "true"); } },
            el("img", { src: safe(s.artworkUrl100).replace("100x100", "300x300"), alt: "", loading: "lazy" }), el("b", { textContent: s.trackName }), el("span", { textContent: s.artistName }));
          b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", `Play ${s.trackName} by ${s.artistName}`); return b;
        }));
        box.stop = () => { audio.pause(); stop(); };
        return box;
      },
      prompt: `Build a music preview web app.\n\nSearch songs with:\nhttps://itunes.apple.com/search?entity=song&limit=24&term=arijit+singh\nEach item in results has trackName, artistName, artworkUrl100 (replace 100x100 with 600x600 for a sharp cover) and previewUrl (a 30-second clip).\n\nShow a grid of covers. Tapping one plays its preview and stops the last one. Add a search box and let me save favourites in the browser.` + END },
    { title: "React, Vue or Svelte: who is winning?", text: "Weekly npm downloads of any packages you type.", api: "npm-downloads", input: ["Packages, with commas", "react, vue, svelte"],
      async run(v) {
        const names = [...new Set(v.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean))].slice(0, 6);
        const all = await Promise.all(names.map((n) => get("https://api.npmjs.org/downloads/point/last-week/" + encodeURIComponent(n))));
        return bars(all.map((d, i) => ({ name: names[i], value: d.downloads, text: short(d.downloads), note: "last week" })).sort((a, b) => b.value - a.value));
      },
      prompt: `Build a page that compares npm packages by downloads.\n\nFor each package call:\nhttps://api.npmjs.org/downloads/point/last-week/react (use the downloads field)\nFor a chart over time call:\nhttps://api.npmjs.org/downloads/range/last-month/react (downloads is a list of day and downloads)\n\nLet me type up to 6 names. Show a ranked bar list and a line chart. Put the names in the page link so I can share a comparison.` + END },
    { title: "What are developers talking about?", text: "The Hacker News front page, right now.", api: "hacker-news-search",
      async run() {
        const { hits } = await get("https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=6");
        return el("ol", { className: "news" }, ...hits.map((h) => el("li", {}, el("b", { textContent: short(h.points || 0) }), el("a", { href: "https://news.ycombinator.com/item?id=" + encodeURIComponent(h.objectID), target: "_blank", rel: "noopener", textContent: h.title }), el("small", { textContent: (h.num_comments || 0) + " comments" }))));
      },
      prompt: `Build a clean reader for Hacker News.\n\nFront page:\nhttps://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=30\nSearch:\nhttps://hn.algolia.com/api/v1/search?query=ai&tags=story\nEach item in hits has title, url, points, num_comments, author and objectID. The discussion is at https://news.ycombinator.com/item?id= plus objectID.\n\nAdd search, sort by points or comments, and hide stories I have already opened.` + END },
    { title: "What are your rupees worth abroad?", text: "Central bank rates, updated on working days.", api: "frankfurter", input: ["Amount in rupees", "10000"],
      async run(v) {
        const amount = Number(v.replace(/[,\s₹]/g, ""));
        if (!(amount > 0) || amount > 1e12) throw new Error("number");
        const d = await get("https://api.frankfurter.dev/v1/latest?base=INR&symbols=USD,EUR,GBP,JPY,SGD,AUD");
        return el("div", { className: "money" }, ...["USD", "EUR", "GBP", "AUD", "SGD", "JPY"].map((c) => [c, d.rates[c]]).map(([c, r]) => el("div", {}, el("b", { textContent: new Intl.NumberFormat("en", { style: "currency", currency: c, currencyDisplay: "symbol" }).format(amount * r) }), el("span", { textContent: new Intl.DisplayNames("en", { type: "currency" }).of(c) }))));
      },
      prompt: `Build a currency converter.\n\nLatest rates:\nhttps://api.frankfurter.dev/v1/latest?base=INR&symbols=USD,EUR,GBP\nPast rates for a chart:\nhttps://api.frankfurter.dev/v1/2026-01-01..?base=INR&symbols=USD\nAll currencies:\nhttps://api.frankfurter.dev/v1/currencies\n\nMultiply my amount by each value in rates. Show the date of the rates, let me pick currencies, and draw a line chart for the one I tap.` + END },
    { title: "Look up any Pokémon.", text: "Artwork, stats and its real cry.", api: "pokeapi", input: ["Pokémon name", "charizard"],
      async run(v) {
        const p = await get("https://pokeapi.co/api/v2/pokemon/" + encodeURIComponent(v.toLowerCase().trim().replace(/\s+/g, "-")));
        const art = safe(p.sprites?.other?.["official-artwork"]?.front_default), cry = safe(p.cries?.latest);
        return el("div", { className: "poke" }, el("div", {}, art ? el("img", { src: art, alt: p.name }) : "", cry ? el("audio", { src: cry, controls: true, preload: "none" }) : ""),
          el("div", {}, el("h4", { textContent: p.name }), el("p", { textContent: p.types.map((t) => t.type.name).join(" and ") }), bars(p.stats.map((s) => ({ name: s.stat.name.replace("special-", "sp. "), value: s.base_stat, text: String(s.base_stat) })))));
      },
      prompt: `Build a Pokédex web app.\n\nOne Pokémon:\nhttps://pokeapi.co/api/v2/pokemon/charizard\nUse name, types[].type.name, stats[].base_stat, sprites.other["official-artwork"].front_default for the picture and cries.latest for the sound.\nA list of names:\nhttps://pokeapi.co/api/v2/pokemon?limit=151\n\nAdd search, filter by type, and a battle mode that compares two Pokémon stat by stat.` + END }
  ];

  function block(idea) {
    const out = el("div", { className: "result-box" }), note = el("p", { className: "status" }); note.setAttribute("role", "status");
    let turn = 0, live = null;
    async function run(value) {
      const mine = ++turn; note.className = "status"; note.textContent = "Getting live data…";
      try {
        const node = await idea.run(value);
        if (mine !== turn) return;
        live?.stop?.(); live = node; out.replaceChildren(node); note.textContent = "";
      } catch (e) {
        if (mine !== turn) return;
        note.className = "status bad";
        note.textContent = e.message === "missing" ? "Nothing found. Check the spelling." : e.message === "number" ? "Type an amount, like 10000." : "This API isn't replying right now. Try again in a minute.";
      }
    }
    const view = el("div", { className: "app" });
    let value = "";
    if (idea.input) {
      const input = el("input", { value: idea.input[1], autocomplete: "off", spellcheck: false }); input.setAttribute("aria-label", idea.input[0]); value = idea.input[1];
      view.append(el("form", { className: "ask", onsubmit(e) { e.preventDefault(); if (!input.value.trim()) return input.focus(); window.BOARD.need(() => run(input.value)); } }, input, el("button", { className: "btn small", textContent: "Go" })));
    }
    view.append(note, out);
    const name = window.FREEAPIS.apis.find((a) => a.id === idea.api).name;
    const node = el("article", { className: "idea" },
      el("div", {}, el("h3", { textContent: idea.title }), el("p", { textContent: idea.text + " Made with " + name + "." }),
        el("div", { className: "acts" },
          el("button", { type: "button", className: "btn small dark", textContent: "Copy the AI prompt", onclick: () => window.BOARD.need(() => window.BOARD.copy(idea.prompt, "Prompt copied. Paste it into any AI chat.")) }),
          el("button", { type: "button", className: "text", textContent: "See the JSON", onclick: () => window.BOARD.need(() => window.BOARD.go(idea.api)) }))),
      view);
    addEventListener("viewchange", () => live?.stop?.());
    // Only call an API when its app is about to be seen.
    new IntersectionObserver((seen, o) => { if (seen.some((s) => s.isIntersecting)) { o.disconnect(); run(value); } }, { rootMargin: "250px" }).observe(node);
    return node;
  }
  document.getElementById("ideaList").append(...IDEAS.map(block));
})();
