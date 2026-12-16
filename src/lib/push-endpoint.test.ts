import { test, expect } from "vitest";
import { pushEndpoint } from "./push-endpoint";
test("device destinations are restricted to HTTPS browser push services", () => {
  for (const url of [
    "https://fcm.googleapis.com/fcm/send/a",
    "https://updates.push.services.mozilla.com/wpush/v2/a",
    "https://web.push.apple.com/a",
    "https://wns2.notify.windows.com/a",
  ])
    expect(pushEndpoint.safeParse(url).success).toBe(true);
  for (const url of [
    "http://fcm.googleapis.com/a",
    "https://localhost/a",
    "https://web.push.apple.com.invalid/a",
    "https://example.com@web.push.apple.com/",
    "https://web.push.apple.com:4433/",
  ])
    expect(pushEndpoint.safeParse(url).success).toBe(false);
});
