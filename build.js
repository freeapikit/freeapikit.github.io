// Makes 1/, 2/, 3/ … (one page per person) and 404.html. Run after changing any file: node build.js
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const { people } = require("./apis.js");
const at = (...p) => path.join(__dirname, ...p);
const hash = (f) => crypto.createHash("sha256").update(fs.readFileSync(at(f), "utf8").replace(/\r\n/g, "\n")).digest("hex").slice(0, 8);
let html = fs.readFileSync(at("index.html"), "utf8");
for (const f of ["style.css", "apis.js", "json.js", "app.js", "ideas.js", "gate.js"]) html = html.replace(new RegExp(`"${f.replace(".", "\\.")}(\\?v=\\w+)?"`), `"${f}?v=${hash(f)}"`);
fs.writeFileSync(at("index.html"), html);
people.forEach((_, i) => {
  fs.mkdirSync(at(String(i + 1)), { recursive: true });
  fs.writeFileSync(at(String(i + 1), "index.html"), html.replace('<html lang="en">', `<html lang="en" data-page="${i + 1}">`).replace(/(href|src)="(icon\.svg|style\.css|apis\.js|json\.js|app\.js|ideas\.js|gate\.js)/g, '$1="../$2'));
});
const map = JSON.stringify(Object.fromEntries(people.map((p, i) => [p.toLowerCase(), i + 1])));
fs.writeFileSync(at("404.html"), `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page not found | FreeAPIKit</title><body style="font:18px system-ui;padding:40px"><h1>Page not found</h1><p><a href="/">Go to FreeAPIKit</a></p><script>var m=${map},k=location.pathname.split("/").filter(Boolean).pop()||"";k=k.replace(/^@/,"").toLowerCase();if(Object.hasOwn(m,k))location.replace("/"+m[k]+"/")</script></body></html>\n`);
