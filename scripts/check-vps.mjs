// Run inside the isolated web container only. Read the local server without following redirects.
import assert from "node:assert/strict";
import { access, constants } from "node:fs/promises";
import http from "node:http";
assert.notEqual(process.getuid(), 0);
await access(".next/cache", constants.W_OK);
await access(
  "node_modules/@fontsource/outfit/files/outfit-latin-400-normal.woff",
  constants.R_OK,
);
await access("scripts/reminders.mjs", constants.R_OK);
for (const file of [
  ".env.local",
  ".env.vps",
  "env.vercel",
  ".mcp.json",
  ".git",
  "worker.env",
  ".reminder-keys",
]) {
  await assert.rejects(access(file), { code: "ENOENT" });
}
for (const [path, method, status, mime] of [
  ["/reminders.js", "GET", 200, /javascript/],
  ["/manifest.webmanifest", "GET", 200, /json/],
  [
    "/_next/image?url=%2Ficons%2Fbrands%2Fafrimoney.png&w=64&q=75",
    "GET",
    200,
    /image/,
  ],
  ["/api/reminders", "POST", 401, null],
]) {
  const res = await new Promise((resolve, reject) => {
    const req = http.request(
      { hostname: "127.0.0.1", port: 3000, path, method, timeout: 15000 },
      resolve,
    );
    req.on("timeout", () => req.destroy(new Error("Timeout")));
    req.on("error", reject);
    req.end();
  });
  res.resume();
  assert.equal(res.statusCode, status, path);
  if (mime) assert.match(res.headers["content-type"], mime);
  console.log(method, path, status, "OK");
}
