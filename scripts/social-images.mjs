// Draw each page's sharing card from its own stop on the train line. Run this
// after adding a page or changing a title or landmark, with bun run dev open.
// Pass paths to redraw only those: node scripts/social-images.mjs /my-work/kenzis
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const origin = "http://localhost:" + (process.env.PORT || 3000);
const publicDir = resolve(import.meta.dirname, "../public");
const chromePath = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

let paths = process.argv.slice(2);
if (!paths.length) {
  const sitemap = await (await fetch(origin + "/sitemap.xml")).text();
  paths = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => new URL(match[1]).pathname);
}

// Runs in the page. Keeps the scenery and puts the page's own title in the sky.
function layOut() {
  const stage = document.querySelector("[data-size]");
  const heading = document.querySelector("h1").innerText.replace(/\s+/g, " ").trim();
  document.querySelector("#card")?.remove();
  document.head.insertAdjacentHTML("beforeend", `<style>
    body > :not(main), main > :not([data-size]), [data-size] :is(h1, p, button) { display: none !important; }
    [data-size] { position: fixed !important; inset: 0; z-index: 99; --scene: 350px !important; --tall: 630px !important; }
    [data-size] > div:first-child { height: 630px; }
    #card { position: fixed; inset: 40px 60px auto; z-index: 100; color: #fff; font-family: var(--font-inter); }
    /* A still image can't wait for the balloons or plane to pass the title. */
    #card::before { content: ""; position: fixed; inset: 0 0 auto; height: 300px; z-index: -1;
      background: linear-gradient(#0a3f82, #0d66ab 87%, transparent); }
    #card b { display: block; font-size: 34px; font-weight: 700; letter-spacing: -.035em; margin-bottom: 10px; }
    #card span { display: block; font-weight: 800; line-height: 1; letter-spacing: -.055em; text-wrap: balance; }
  </style>`);
  const card = document.createElement("div");
  card.id = "card";
  const name = document.createElement("b"), title = document.createElement("span");
  name.textContent = "Jacob Barkin";
  title.textContent = heading;
  card.append(name, title);
  document.querySelector("main").append(card);
  card.style.setProperty("display", "block", "important");
  // The largest size that leaves the landmark clear.
  let size = 132;
  do title.style.fontSize = `${size -= 2}px`;
  while (size > 40 && (title.offsetHeight > 172 || title.scrollWidth > title.clientWidth));
  return heading;
}

const profile = mkdtempSync(join(tmpdir(), "social-images-"));
const chrome = spawn(chromePath, [
  "--headless=new", "--remote-debugging-port=0", "--hide-scrollbars", `--user-data-dir=${profile}`, "about:blank",
], { stdio: ["ignore", "ignore", "pipe"] });
// Listen now, because Chrome may fail to start or be gone before the cleanup runs.
const closed = new Promise(done => chrome.once("close", done));
try {
  const endpoint = await new Promise((found, failed) => {
    let log = "";
    chrome.on("error", failed);
    chrome.on("exit", () => failed(new Error("Chrome exited early. Set CHROME_PATH if it's installed elsewhere.")));
    chrome.stderr.on("data", chunk => {
      const url = (log += chunk).match(/ws:\S+/);
      if (url) found(url[0]);
    });
  });
  const socket = new WebSocket(endpoint);
  await once(socket, "open");
  const waiting = new Map();
  let id = 0, sessionId;
  socket.onmessage = ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    if (error) waiting.get(id)?.[1](new Error(error.message));
    else waiting.get(id)?.[0](result);
    waiting.delete(id);
  };
  const send = (method, params = {}) => new Promise((...settle) => {
    waiting.set(++id, settle);
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });
  async function run(expression) {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    assert(!exceptionDetails, exceptionDetails?.exception?.description);
    return result.value;
  }
  const pause = ms => new Promise(done => setTimeout(done, ms));

  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  ({ sessionId } = await send("Target.attachToTarget", { targetId, flatten: true }));
  await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  await send("Emulation.setEmulatedMedia", { features: [
    { name: "prefers-reduced-motion", value: "reduce" }, { name: "prefers-color-scheme", value: "light" },
  ] });

  for (const path of paths) {
    const html = await (await fetch(origin + path)).text();
    const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    assert(image, `No sharing image set for ${path}`);
    const file = new URL(image).pathname;
    if (!file.startsWith("/images/social/")) continue; // Uses the homepage's card.
    await send("Page.navigate", { url: origin + path });
    // shortcut: a fixed wait for the scene to draw, watch for a drawn canvas if cards come out blank.
    await pause(3500);
    const heading = await run(`(${layOut})()`);
    await pause(1200);
    const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 84 });
    const output = join(publicDir, file);
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, Buffer.from(data, "base64"));
    console.log(file, heading);
  }
} finally {
  chrome.kill();
  await closed;
  rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
}
