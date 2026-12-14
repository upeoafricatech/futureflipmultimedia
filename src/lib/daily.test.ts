import { it, expect, vi, afterEach } from "vitest";
import { invitation, report, finishRoom } from "./daily";
vi.mock("server-only", () => ({}));
const id = "50000000-0000-4000-8000-000000000001";
const person = "50000000-0000-4000-8000-000000000002";
const name = "ff-" + id.replaceAll("-", "");
const slot = {
  person,
  name: "Learner",
  capacity: 20,
  start: 1700000000,
  end: 2000000000,
};
const room = {
  name,
  url: "https://example.daily.co/" + name,
  privacy: "private",
  config: { exp: slot.end, eject_at_room_exp: true },
};
function mock(...responses: unknown[]) {
  vi.stubEnv("DAILY_API_KEY", "test");
  const fetch = vi.fn();
  for (const r of responses)
    fetch.mockResolvedValueOnce(
      Response.json(r, { status: r === null ? 404 : 200 }),
    );
  vi.stubGlobal("fetch", fetch);
  return fetch;
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it("creates a private room and grants only moderation to the host", async () => {
  const fetch = mock(null, room, { token: "host" });
  expect((await invitation(id, slot, true)).token).toBe("host");
  const payload = (index: number) =>
    JSON.parse(fetch.mock.calls[index][1].body);
  expect(payload(1)).toMatchObject({
    privacy: "private",
    properties: {
      enable_recording: false,
      enable_transcription_storage: false,
      enable_knocking: false,
      eject_at_room_exp: true,
      max_participants: 21,
    },
  });
  expect(payload(2).properties).toMatchObject({
    permissions: { canAdmin: ["participants"] },
    is_owner: false,
    enable_recording_ui: false,
    auto_start_transcription: false,
    room_name: name,
  });
});
it("never provisions rooms for members or allows streaming", async () => {
  const fetch = mock(room, { token: "token" });
  const ticket = await invitation(id, slot, false);
  expect(ticket.url).not.toContain("token");
  const { properties: p } = JSON.parse(fetch.mock.calls[1][1].body);
  expect(p).toMatchObject({
    is_owner: false,
    user_id: person,
    start_cloud_recording: false,
    start_audio_off: true,
    start_video_off: true,
    permissions: { canAdmin: false },
    enable_screenshare: false,
  });
  expect(p.exp).toBeLessThanOrEqual(Math.floor(Date.now() / 1000) + 120);
  const missing = mock(null);
  await expect(invitation(id, slot, false)).rejects.toThrow();
  expect(missing).toHaveBeenCalledTimes(1);
});
it("accepts Daily's empty recording mode on a private room", async () => {
  mock(
    { ...room, config: { ...room.config, enable_recording: "" } },
    { token: "host" },
  );
  expect((await invitation(id, slot, true)).token).toBe("host");
});
it("refuses unsafe rooms", async () => {
  for (const bad of [
    { privacy: "public" },
    { config: { ...room.config, enable_recording: "cloud" } },
    { url: "https://example.com/" + name },
  ]) {
    const f = mock({ ...room, ...bad });
    await expect(invitation(id, slot, true)).rejects.toThrow();
    expect(f).toHaveBeenCalledTimes(1);
  }
});
it("requires provider participation and strips names and host visits", async () => {
  const visit = {
    participant_id: "p",
    user_id: person,
    join_time: 100,
    duration: 70,
    user_name: "Unused",
  };
  const fetch = mock(
    { data: [{ id: "meeting", room: name }] },
    { data: [visit, { ...visit, user_id: id }, { ...visit, duration: null }] },
  );
  expect(await report(id)).toEqual([{ person, arrived: 100, departed: 170 }]);
  expect(fetch.mock.calls[0][0]).not.toContain("no_participants");
});
it("expires the room to end the call", async () => {
  const now = Math.floor(Date.now() / 1000);
  const fetch = mock(room, { ...room, config: { ...room.config, exp: 1 } });
  await finishRoom(id);
  expect(
    JSON.parse(fetch.mock.calls[1][1].body).properties.exp,
  ).toBeGreaterThanOrEqual(now + 8);
  expect(
    JSON.parse(fetch.mock.calls[1][1].body).properties.eject_at_room_exp,
  ).toBe(true);
});
it("does not extend a room that is already about to expire", async () => {
  const exp = Math.floor(Date.now() / 1000) + 3;
  const fetch = mock({ ...room, config: { ...room.config, exp } });
  await finishRoom(id);
  expect(fetch).toHaveBeenCalledTimes(1);
});
