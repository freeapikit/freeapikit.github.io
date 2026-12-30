/* Interactive JSON view: fold, filter, and tap any line to copy its path.
   API replies are only ever added as text, or as an https image/audio source. */
(function (root) {
  "use strict";
  const isBox = (v) => v !== null && typeof v === "object";
  const step = (path, key) => typeof key === "number" ? `${path}[${key}]` : /^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`;
  const entries = (v) => Array.isArray(v) ? v.map((x, i) => [i, x]) : Object.entries(v);
  const hit = (key, v, q) => String(key).toLowerCase().includes(q) || (isBox(v) ? entries(v).some(([k, x]) => hit(k, x, q)) : String(v).toLowerCase().includes(q));

  // Finds pictures and sounds anywhere in a reply.
  function media(value) {
    const found = { images: [], audio: [] }, seen = new Set(); let left = 60000;
    (function walk(v) {
      if (left-- < 0) return;
      if (isBox(v)) return entries(v).forEach(([, x]) => walk(x));
      if (typeof v !== "string" || !/^https:\/\/\S+$/.test(v) || seen.has(v)) return;
      seen.add(v);
      if (/\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(v) || /\/(image|thumb)\/.*(jpg|png)/i.test(v)) found.images.push(v);
      else if (/\.(mp3|m4a|ogg|wav)(\?|$)/i.test(v)) found.audio.push(v);
    })(value);
    return found;
  }
  if (typeof module !== "undefined" && module.exports) { module.exports = { step, hit, media }; return; }

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const LIMIT = 40;

  function line(key, v, path, onPath) {
    const b = el("button", "leaf"); b.type = "button"; b.title = "Copy path: " + path;
    if (key !== null) b.append(el("span", "k", String(key)), ": ");
    const kind = v === null ? "null" : typeof v;
    b.append(el("span", "v " + kind, kind === "string" ? JSON.stringify(v) : String(v)));
    b.addEventListener("click", () => onPath(path));
    return b;
  }
  function node(key, v, path, depth, q, onPath) {
    if (!isBox(v)) return line(key, v, path, onPath);
    const list = entries(v), wrap = el("div", "node"), head = el("button", "fold"), kids = el("div", "kids");
    head.type = "button";
    if (key !== null) head.append(el("span", "k", String(key)), " ");
    head.append(el("span", "size", Array.isArray(v) ? `[ ${list.length} ]` : `{ ${list.length} }`));
    const own = q && String(key).toLowerCase().includes(q);
    const shown = q && !own ? list.filter(([k, x]) => hit(k, x, q)) : list;
    let done = 0;
    function more() {
      const old = kids.querySelector(":scope > .more"); if (old) old.remove();
      shown.slice(done, done + LIMIT).forEach(([k, x]) => kids.append(node(k, x, step(path, k), depth + 1, own ? "" : q, onPath)));
      done += LIMIT;
      if (done < shown.length) { const m = el("button", "more", `Show ${Math.min(LIMIT, shown.length - done)} more`); m.type = "button"; m.addEventListener("click", more); kids.append(m); }
    }
    function set(open) { if (open && !done) more(); kids.hidden = !open; head.setAttribute("aria-expanded", open); }
    head.addEventListener("click", () => set(kids.hidden));
    wrap.append(head, kids);
    set(q ? true : depth < 2 && list.length <= 60 || depth === 0);
    return wrap;
  }
  root.JSONVIEW = {
    media,
    draw(box, value, { filter = "", onPath }) {
      const q = filter.trim().toLowerCase();
      if (q && !(isBox(value) ? entries(value).some(([k, x]) => hit(k, x, q)) : hit("", value, q))) return box.replaceChildren(el("p", "none", `Nothing matches “${filter}”.`));
      box.replaceChildren(node(null, value, "data", 0, q, onPath));
    }
  };
})(this);
