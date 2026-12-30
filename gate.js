/* Follow, then paste a post link, then the list opens. The page can't see what someone
   does on X: it only knows Follow was tapped and the link has the right format. */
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

  const { people, gate } = root.FREEAPIS;
  const account = people[(Number(document.documentElement.dataset.page) || 1) - 1];
  const KEY = "freeapikit_open_" + account.toLowerCase();
  const $ = (id) => document.getElementById(id);
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch {}
  if (!gate || saved) { root.BOARD.open(); return; }
  root.BOARD.locked();

  let followed = false;
  $("post").placeholder = "https://x.com/" + account + "/status/…";
  $("posts").href = "https://x.com/" + account;
  $("gateFollow").href = "https://x.com/intent/follow?screen_name=" + account;
  document.querySelectorAll(".follow, #gateFollow").forEach((n) => n.addEventListener("click", () => {
    followed = true;
    $("gateFollow").textContent = "Follow opened ✓";
    $("gateError").textContent = "";
  }));
  $("post").addEventListener("input", () => { $("gateError").textContent = ""; $("post").removeAttribute("aria-invalid"); });
  $("gate").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!followed) { $("gateError").textContent = "Tap Follow first."; $("gateFollow").focus(); return; }
    if (!postId($("post").value, account)) {
      $("gateError").textContent = "Paste a link to a post by @" + account + ".";
      $("post").setAttribute("aria-invalid", "true"); $("post").focus(); return;
    }
    try { localStorage.setItem(KEY, "1"); } catch {}
    root.BOARD.open();
    root.scrollTo(0, 0);
  });
})(this);
