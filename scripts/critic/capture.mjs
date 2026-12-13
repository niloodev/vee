import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";

import { CDP_PORT } from "./critic.constants.mjs";

const USAGE = `Drives and photographs the Vee window opened by npm run dev:critic.

  node scripts/critic/capture.mjs [--out <file.png>] [options]

  --out <file>       where to save the shot (no --out: only run the actions)
  --size <WxH>       viewport for the shot (default: the window size)
  --eval <js>        script to run in the page first, such as a click
  --upload <css>     file input to fill, with --file
  --file <path>      file to put in the --upload input
  --wait <ms>        pause after each action (default 400)
  --port <n>         DevTools port (default ${CDP_PORT})

Actions run in this order: --upload, then --eval, then the shot.`;

const { values } = parseArgs({
  options: {
    out: { type: "string" },
    size: { type: "string" },
    eval: { type: "string" },
    upload: { type: "string" },
    file: { type: "string" },
    wait: { type: "string", default: "400" },
    port: { type: "string", default: String(CDP_PORT) },
    help: { type: "boolean", default: false },
  },
});

const hasAction = values.out || values.eval || values.upload;
if (values.help || !hasAction) {
  console.log(USAGE);
  process.exit(values.help ? 0 : 1);
}

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

if (Boolean(values.upload) !== Boolean(values.file))
  fail("--upload and --file go together.");
if (values.file && !existsSync(values.file))
  fail(`There is no file at ${values.file}.`);

const targets = await fetch(`http://127.0.0.1:${values.port}/json`)
  .then((response) => response.json())
  .catch(() =>
    fail(
      `Nothing answers on port ${values.port}. Start the app with npm run dev:critic.`,
    ),
  );
const { devUrl } = JSON.parse(
  readFileSync(
    join(import.meta.dirname, "..", "..", "src-tauri", "tauri.conf.json"),
    "utf8",
  ),
).build;
const page = targets.find(
  (target) => target.type === "page" && target.url.startsWith(devUrl),
);
if (!page)
  fail(
    `No page of ${devUrl} answers on port ${values.port}: the Vee window of npm run dev:critic is not open.`,
  );

const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((open, error) => {
  socket.addEventListener("open", open, { once: true });
  socket.addEventListener("error", error, { once: true });
});

let nextId = 0;
const pending = new Map();
socket.addEventListener("message", (event) => {
  const reply = JSON.parse(event.data);
  const waiting = pending.get(reply.id);
  if (!waiting) return;
  pending.delete(reply.id);
  if (reply.error) waiting.reject(new Error(reply.error.message));
  else waiting.resolve(reply.result);
});

const send = (method, params = {}) =>
  new Promise((resolveReply, rejectReply) => {
    nextId += 1;
    pending.set(nextId, { resolve: resolveReply, reject: rejectReply });
    socket.send(JSON.stringify({ id: nextId, method, params }));
  });

const pause = () =>
  new Promise((done) => setTimeout(done, Number(values.wait)));

const upload = async (selector, file) => {
  const { root } = await send("DOM.getDocument");
  const { nodeId } = await send("DOM.querySelector", {
    nodeId: root.nodeId,
    selector,
  });
  if (!nodeId) fail(`Nothing matches ${selector}.`);
  await send("DOM.setFileInputFiles", { nodeId, files: [resolve(file)] });
};

try {
  if (values.size) {
    const [width, height] = values.size.split("x").map(Number);
    if (!width || !height)
      fail(`--size must look like 1280x720, not ${values.size}.`);
    await send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
  }
  if (values.upload) {
    await upload(values.upload, values.file);
    await pause();
  }
  if (values.eval) {
    const { exceptionDetails } = await send("Runtime.evaluate", {
      expression: values.eval,
      awaitPromise: true,
      userGesture: true,
    });
    if (exceptionDetails)
      fail(
        `--eval failed: ${exceptionDetails.exception?.description ?? exceptionDetails.text}`,
      );
    await pause();
  }
  if (values.out) {
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    const file = resolve(values.out);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, Buffer.from(data, "base64"));
    console.log(file);
  }
} finally {
  if (values.size) await send("Emulation.clearDeviceMetricsOverride");
  socket.close();
}
