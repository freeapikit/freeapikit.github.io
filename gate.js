/* Follow, paste a post link, repost, then the list opens. The page can't see what someone
   does on X: it only knows the buttons were tapped, that they left and came back, and that
   the link has the right format. */
(function (root) {
  "use strict";
  const HOSTS = ["x.com", "www.x.com", "mobile.x.com", "twitter.com", "www.twitter.com", "mobile.twitter.com"];

  // Returns the post id if text is a link to a post by account, otherwise "".
  function postId(text, account) {
    text = String(text || "").trim();
    if (!text || /[\s\\]/.test(text)) return "";
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) text = "https://" + text;
    let url;
    try { url = new URL(text); } catch { return ""; }
    if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.port || !HOSTS.includes(url.hostname)) return "";
    const p = url.pathname.split("/");
    return p[1].toLowerCase() === account.toLowerCase() && /^status$/i.test(p[2] || "") && /^\d{5,25}$/.test(p[3] || "") ? p[3] : "";
  }
  if (typeof module !== "undefined" && module.exports) { module.exports = postId; return; }

  const { people, gate, posts } = root.FREEAPIS;
  const account = people[(Number(document.documentElement.dataset.page) || 1) - 1];
  const KEY = "freeapikit_open_" + account.toLowerCase(), STEP = "freeapikit_step_" + account.toLowerCase();
  const $ = (id) => document.getElementById(id);
  const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const save = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
  if (!gate || read(KEY)) { root.BOARD.open(); return; }

  // With a launch post set in apis.js, only that post counts. Otherwise any post by the account does.
  const launch = postId(posts[account], account);
  const post = () => { const id = postId($("post").value, account); return launch && id !== launch ? "" : id; };
  const wrong = launch ? "That isn’t the right post. Tap “Open this post” and copy its link." : "Paste a link to a post by @" + account + ".";
  // waiting: "" | "follow" | "repost". Kept between page loads, because phones often reload a tab on return.
  let state = { followed: false, waiting: "", post: "" }, away = false, done = false;
  try { state = { ...state, ...JSON.parse(read(STEP)) }; } catch {}
  const keep = () => save(STEP, JSON.stringify(state));

  $("post").placeholder = "https://x.com/" + account + "/status/…";
  $("posts").href = launch ? posts[account] : "https://x.com/" + account;
  if (launch) { $("posts").textContent = "Open this post"; $("postLabel").textContent = "Paste the link to this post by "; }
  $("gateFollow").href = "https://x.com/intent/follow?screen_name=" + account;

  function draw() {
    const ok = Boolean(post());
    $("step2").classList.toggle("wait", !state.followed); $("post").disabled = !state.followed;
    $("step3").classList.toggle("wait", !ok || !state.followed);
    $("step1").classList.toggle("done", state.followed); $("step2").classList.toggle("done", state.followed && ok);
    $("gateFollow").textContent = state.followed ? "Done ✓" : state.waiting === "follow" ? "I’ve followed" : "Follow on X";
    $("repost").textContent = state.waiting === "repost" ? "I’ve reposted, open the list" : "Repost and open the list";
    $("repost").setAttribute("aria-disabled", String(!ok || !state.followed));
  }
  function say(text, field) {
    $("gateError").textContent = text;
    if (field) field.focus();
  }
  function finish() {
    if (done) return;
    done = true; save(KEY, "1"); save(STEP, null);
    root.BOARD.open(); root.scrollTo(0, 0);
  }
  function followedNow() { state.followed = true; state.waiting = ""; keep(); draw(); say("", $("post")); }

  function follow(e) {
    if (state.followed) return;
    // A second tap covers browsers where the page can't tell that someone left.
    if (state.waiting === "follow" && e.currentTarget === $("gateFollow")) { e.preventDefault(); return followedNow(); }
    state.waiting = "follow"; away = false; keep(); say("");
    setTimeout(draw, 0); // after the browser has followed the link
  }
  document.querySelectorAll(".follow, #gateFollow").forEach((n) => n.addEventListener("click", follow));
  $("post").addEventListener("input", () => {
    if (state.waiting === "repost") state.waiting = "";
    state.post = $("post").value; keep(); say(""); $("post").removeAttribute("aria-invalid"); draw();
  });
  $("repost").addEventListener("click", (e) => {
    const id = post();
    if (!state.followed) { e.preventDefault(); return say("Start with step 1: follow on X, then come back.", $("gateFollow")); }
    if (!id) { e.preventDefault(); $("post").setAttribute("aria-invalid", "true"); return say(wrong, $("post")); }
    if (state.waiting === "repost") { e.preventDefault(); return finish(); }
    $("repost").href = "https://x.com/intent/retweet?tweet_id=" + id;
    state.waiting = "repost"; away = false; keep(); say("");
    setTimeout(draw, 0);
  });
  $("gate").addEventListener("submit", (e) => { e.preventDefault(); $("repost").click(); });

  function left() { if (state.waiting) away = true; }
  function back() {
    if (done || !away || document.hidden) return;
    away = false;
    if (state.waiting === "follow") followedNow(); else if (state.waiting === "repost" && post()) finish();
  }
  root.addEventListener("blur", left);
  root.addEventListener("focus", back);
  root.addEventListener("pageshow", back);
  document.addEventListener("visibilitychange", () => document.hidden ? left() : back());

  $("post").value = state.post;
  draw();
})(this);
