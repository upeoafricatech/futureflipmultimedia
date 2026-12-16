// Check a local Next build with production-style host routing. Never follows redirects.
import http from "node:http";
import assert from "node:assert/strict";

const cases = [
  ["console", "/console/auditions", 307],
  ["console", "/console/certificates", 307],
  ["account", "/dashboard/auditions", 307],
  ["account", "/dashboard/certificates", 307],
  ["www", "/api/reminders", 405],
  ["www", "/verify/invalid", 200],
  ["console", "/", 307],
  ["console", "/console", 307],
  ["console", "/console/login", 200],
  ["console", "/console/preview/example", 307],
  ["console", "/console/team", 307],
  ["console", "/console/newsletter/export", 307],
  ["console", "/console/voting/export", 307],
  ["console", "/api/admin/search", 401],
  ["console", "/sitemap.xml", 404],
  ["console", "/llms.txt", 404],
  ["console", "/robots.txt", 200],
  ["account", "/dashboard/tickets", 307],
  ["account", "/login", 200],
  ["www", "/console", 307],
  ["www", "/api/admin/search", 404],
];
for (const [sub, path, status] of cases) {
  const host =
    sub +
    (process.env.FF_TEST_SANDBOX === "1" && sub !== "www"
      ? ".sandbox.invalid"
      : ".futureflipmultimedia.com");
  const res = await new Promise((resolve, reject) =>
    http
      .get(
        {
          hostname: "127.0.0.1",
          port: 3248,
          path,
          headers: { Host: host, "User-Agent": "Googlebot" },
        },
        resolve,
      )
      .on("error", reject),
  );
  let body = "";
  for await (const chunk of res) body += chunk;
  const label = sub + path;
  assert.equal(res.statusCode, status, label);
  assert.match(res.headers["x-robots-tag"] ?? "", /noindex/, label);
  assert.match(res.headers["cache-control"] ?? "", /no-store/, label);
  assert.equal(res.headers["referrer-policy"], "no-referrer", label);
  assert.equal(res.headers["x-frame-options"], "DENY", label);
  if (path.endsWith("/login"))
    assert.match(body, /<meta name="robots" content="noindex/, label);
  if (status === 307 && sub !== "www" && path !== "/")
    assert.match(res.headers.location, /\/login\?/, label);
  if (path === "/robots.txt") assert.doesNotMatch(body, /^Disallow: \/$/m);
  console.log(label, status, "OK");
}
