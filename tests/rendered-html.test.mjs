import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(new Request("http://localhost/", { headers: { accept: "text/html" } }), {
    ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
  }, { waitUntil() {}, passThroughOnException() {} });
}

test("server renders the Sushi Me concept", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /Sushi Me Dubai/);
  assert.match(html, /Made precise/);
  assert.match(html, /Japanese technique/);
  assert.match(html, /Order online/);
  assert.match(html, /aria-label="From grain to plate"/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape/);
});

test("keeps the client flows and local assets in place", async () => {
  const [app, css, layout, packageJson] = await Promise.all([
    readFile(new URL("../app/SushiApp.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);
  assert.match(app, /sushime-cart/);
  assert.match(app, /ROLL15/);
  assert.match(app, /Mock reservation confirmed/);
  assert.match(app, /Dubai Silicon Oasis/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(layout, /Sushi Me Dubai/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
});

test("promotes the story into one continuous five-state canvas home", async () => {
  const [app, sequence, timeline, css] = await Promise.all([
    readFile(new URL("../app/SushiApp.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/SushiScrollCanvas.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/sushi-sequence.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  assert.match(app, /<SushiScrollCanvas/);
  assert.doesNotMatch(app, /page === "story"|nav\("story"\)|function Story\(/);
  assert.equal([...sequence.matchAll(/data-sequence-state=/g)].length, 1);
  assert.match(sequence, /<canvas[^>]+aria-hidden="true"/);
  assert.match(sequence, /ResizeObserver/);
  assert.match(sequence, /requestAnimationFrame/);
  assert.match(sequence, /addEventListener\("scroll", schedule, \{ passive: true \}\)/);
  assert.equal([...timeline.matchAll(/index: "0[1-5]"/g)].length, 5);
  assert.match(css, /\.sushi-sequence\{[^}]*height:560vh/s);
  assert.match(css, /\.sushi-sequence__sticky\{[^}]*position:sticky/s);
  assert.match(css, /\.sushi-sequence\.is-reduced-motion\{height:auto/s);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /\.site-shell\{[^}]*overflow:clip/s);
});
