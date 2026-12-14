import "server-only";
import { z } from "zod";
import { permit } from "./live";

async function api(path: string, body?: unknown, allowMissing = false) {
  const key = process.env.DAILY_API_KEY?.trim();
  if (!key) throw Error("Daily not configured");
  const r = await fetch("https://api.daily.co/v1/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
    redirect: "error",
  });
  if (allowMissing && r.status === 404) return null;
  if (!r.ok) throw Error("Daily request failed (" + r.status + ")");
  return r.json() as Promise<unknown>;
}
const roomName = (id: string) => "ff-" + id.replaceAll("-", "");
export async function ejectLearner(session: string, participant: string) {
  await api("rooms/" + roomName(session) + "/eject", {
    user_ids: [participant],
    ban: true,
  });
}
const room = z.object({
  name: z.string(),
  url: z.url(),
  privacy: z.literal("private"),
  config: z.object({
    exp: z.number(),
    eject_at_room_exp: z.literal(true),
    enable_knocking: z.literal(false).optional(),
    // Daily can return an empty string when recording was explicitly disabled.
    enable_recording: z.union([z.literal(false), z.literal("")]).nullish(),
    enable_transcription_storage: z.literal(false).optional(),
  }),
});
export async function invitation(
  id: string,
  access: z.infer<typeof permit>,
  host: boolean,
) {
  const name = roomName(id);
  const path = "rooms/" + name;
  let data = await api(path, undefined, true);
  if (!data && host) {
    const properties = {
      exp: access.end,
      eject_at_room_exp: true,
      enable_knocking: false,
      enable_chat: true,
      enable_shared_chat_history: false,
      enable_hand_raising: true,
      enable_network_ui: true,
      enable_prejoin_ui: true,
      enable_screenshare: true,
      start_audio_off: true,
      start_video_off: true,
      enable_recording: false,
      enable_transcription_storage: false,
      enable_live_captions_ui: false,
      ...(access.capacity ? { max_participants: access.capacity + 1 } : {}),
    };
    try {
      data = await api("rooms", { name, privacy: "private", properties });
    } catch {
      data = await api(path);
    }
  }
  const parsed = room.parse(data);
  const address = new URL(parsed.url);
  if (
    parsed.name !== name ||
    parsed.config.exp !== access.end ||
    address.protocol !== "https:" ||
    !address.hostname.endsWith(".daily.co") ||
    address.pathname !== "/" + name
  )
    throw Error("Room settings changed");
  const exp = Math.min(access.end, Math.floor(Date.now() / 1000) + 120);
  // Participant moderation alone excludes recording, streaming and transcription.
  const properties = {
    room_name: name,
    user_id: access.person,
    user_name: access.name.slice(0, 50),
    exp,
    eject_at_token_exp: false,
    is_owner: false,
    permissions: {
      canAdmin: host ? ["participants"] : false,
      canSend: host ? true : ["audio", "video"],
    },
    enable_recording_ui: false,
    start_cloud_recording: false,
    auto_start_transcription: false,
    enable_live_captions_ui: false,
    start_audio_off: true,
    start_video_off: true,
    enable_screenshare: host,
    enable_prejoin_ui: true,
  };
  const { token } = z
    .object({ token: z.string().min(1) })
    .parse(await api("meeting-tokens", { properties }));
  return { url: parsed.url, token };
}
export async function finishRoom(id: string) {
  const path = "rooms/" + roomName(id);
  const current = await api(path, undefined, true);
  if (!current) return;
  // Daily rejects expirations that pass in transit. Never extend a room
  // already expiring within this short shutdown window.
  const exp = Math.ceil(Date.now() / 1000) + 8;
  if (room.parse(current).config.exp <= exp) return;
  const updated = room.parse(
    await api(path, { properties: { exp, eject_at_room_exp: true } }),
  );
  if (updated.config.exp > exp) throw Error("Could not close room");
}
const meetings = z.object({
  data: z.array(z.object({ id: z.string(), room: z.string() })),
});
const people = z.object({
  data: z.array(
    z.object({
      participant_id: z.string(),
      user_id: z.string().nullish(),
      join_time: z.number(),
      duration: z.number().nullable(),
    }),
  ),
});
export async function report(id: string) {
  const name = roomName(id);
  const rows: { person: string; arrived: number; departed: number }[] = [];
  let cursor = "";
  for (let page = 0; page < 20; page++) {
    const { data } = meetings.parse(
      // Daily also drops the room name with no_participants=true. Keep it
      // so each meeting can be checked against this session before crediting.
      await api("meetings?room=" + name + "&limit=100" + cursor),
    );
    for (const meeting of data) {
      if (meeting.room !== name) throw Error("Unexpected room");
      let after = "";
      for (let n = 0; n < 100; n++) {
        const participants = people.parse(
          await api(
            "meetings/" +
              encodeURIComponent(meeting.id) +
              "/participants?limit=100" +
              after,
          ),
        ).data;
        for (const p of participants) {
          if (
            !p.user_id ||
            p.user_id === id ||
            !z.uuid().safeParse(p.user_id).success ||
            !p.duration ||
            p.duration < 0
          )
            continue;
          rows.push({
            person: p.user_id,
            arrived: Math.floor(p.join_time),
            departed: Math.floor(p.join_time + p.duration),
          });
        }
        if (participants.length < 100) break;
        after =
          "&joined_after=" +
          encodeURIComponent(participants.at(-1)!.participant_id);
      }
    }
    if (data.length < 100) break;
    cursor = "&starting_after=" + encodeURIComponent(data.at(-1)!.id);
  }
  return rows;
}
