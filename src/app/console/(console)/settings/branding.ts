"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { PUBLIC_TAG } from "@/lib/public-cache";
import { createClient } from "@/lib/console-supabase/server";
import { getStaff } from "@/lib/cms";
import { logoPath, iconFiles } from "@/lib/brand";

const fields = z.object({
  logo: logoPath.or(z.literal("")),
  icon: z.enum(["keep", "replace", "remove"]),
});
const png = z.file().mime("image/png").max(1500000);

export async function saveBranding(form: FormData) {
  const staff = await getStaff();
  if (staff?.role !== "owner")
    return { error: "Only owners can update branding." };
  const input = fields.safeParse(Object.fromEntries(form));
  if (!input.success)
    return {
      error: "Select a PNG, JPEG or WebP logo from your media library.",
    };
  const db = await createClient();
  const bucket = db.storage.from("public-media");
  const icon = input.data.icon;
  const folder = "brand/icons/" + crypto.randomUUID();
  const files: { path: string; bytes: Buffer }[] = [];
  if (icon === "replace") {
    for (const [name, size] of Object.entries(iconFiles)) {
      const f = png.safeParse(form.get(name));
      if (!f.success) return { error: "Select a smaller app icon." };
      const bytes = Buffer.from(await f.data.arrayBuffer());
      if (
        bytes.length < 33 ||
        bytes.toString("hex", 0, 16) !== "89504e470d0a1a0a0000000d49484452" ||
        bytes.readUInt32BE(16) !== size ||
        bytes.readUInt32BE(20) !== size
      )
        return { error: "Use a valid square app icon." };
      files.push({ path: folder + "/" + name + ".png", bytes });
    }
    for (const file of files) {
      const { error } = await bucket.upload(file.path, file.bytes, {
        contentType: "image/png",
        cacheControl: "31536000",
      });
      if (error) {
        await bucket.remove(files.map((f) => f.path));
        return { error: "Could not upload the app icon. Try again." };
      }
    }
  }
  const { error } = await db
    .from("console_settings")
    .update({
      logo_path: input.data.logo || null,
      ...(icon === "keep"
        ? {}
        : { icon_path: icon === "remove" ? null : folder }),
    })
    .eq("id", 1)
    .select("id")
    .single();
  if (error) {
    if (files.length) await bucket.remove(files.map((f) => f.path));
    return { error: "Could not save branding. Check access and try again." };
  }
  revalidateTag(PUBLIC_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/manifest.webmanifest");
  return { error: null };
}
