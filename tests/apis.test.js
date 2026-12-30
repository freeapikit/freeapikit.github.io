const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path");
const { apis, people, posts } = require("../apis.js");
test("every API is complete and names are unique", () => {
  assert.equal(new Set(apis.map((a) => a.name)).size, apis.length);
  for (const a of apis) { for (const k of ["name", "cat", "what", "docs"]) assert.ok(a[k], a.name + " " + k); new URL(a.docs); if (a.open) new URL(a.url); else { new URL(a.key); assert.ok(a.limit && a.card); } }
});
test("each person has a built page", () => people.forEach((_, i) => assert.match(fs.readFileSync(path.join(__dirname, "..", String(i + 1), "index.html"), "utf8"), new RegExp(`data-page="${i + 1}"[\\s\\S]*\\.\\./app\\.js\\?v=`))));
const postId = require("../gate.js");
test("launch posts belong to the person they are listed under", () => { for (const [who, link] of Object.entries(posts)) { assert.ok(people.includes(who), who); assert.ok(postId(link, who), link); } });
