const test = require("node:test"), assert = require("node:assert");
const { step, hit, media } = require("../json.js"), { apis, build, fields } = require("../apis.js");
test("paths", () => { assert.equal(step(step("data", "a"), 0), "data.a[0]"); assert.equal(step("data", "x-y"), 'data["x-y"]'); });
test("filter looks at keys and values, at any depth", () => { assert.ok(hit("a", { b: [{ c: "Hello" }] }, "hello")); assert.ok(!hit("a", { b: 1 }, "zz")); });
test("media takes https pictures and sounds only", () => assert.deepEqual(media({ a: "https://x.y/a.png", b: ["https://x.y/b.mp3", "http://x.y/c.png", "javascript:alert(1).png"] }), { images: ["https://x.y/a.png"], audio: ["https://x.y/b.mp3"] }));
test("values go into the path and the query, encoded", () => {
  assert.equal(build("https://a.b/{w=hi}?q=x+y&z", { w: "a/b?c", q: "1&2" }), "https://a.b/a%2Fb%3Fc?q=1%262&z");
  assert.deepEqual(fields("https://a.b/{w=hi}?q=x+y&z"), [{ key: "w", value: "hi" }, { key: "q", value: "x y" }]);
});
test("no leftover braces, no repeated field names", () => { for (const a of apis.filter((x) => x.open)) { assert.ok(!/[{}]/.test(a.url), a.name); const k = fields(a.template).map((f) => f.key); assert.equal(new Set(k).size, k.length, a.name); } });
