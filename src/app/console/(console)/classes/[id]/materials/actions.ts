"use server";
import { revalidatePath } from "next/cache";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { formsService } from "@/lib/verified-forms";
import {
  destination,
  material,
  fileInfo,
  inspectMaterial,
  formats,
  materials,
} from "@/lib/class-materials";
import { z } from "zod";

export async function changeMaterial(form: FormData) {
  const staff = await getStaff();
  if (!staff || !["owner", "editor"].includes(staff.role))
    return "Editor access required.";
  const input = destination
    .extend({ action: z.enum(["remove", "attach"]) })
    .safeParse({
      course: form.get("course"),
      version: form.get("version") || null,
      remove: form.get("remove") || null,
      action: form.get("action"),
    });
  if (!input.success) return "Check the selected lesson.";
  const { course, version, remove, action } = input.data;
  const db = await createClient();
  const current = materials.safeParse(
    (await db.rpc("class_materials", { p_class: course, p_editor: true })).data,
  ).data;
  if (
    !current ||
    (version && !current.lessons.some((l) => l.version === version)) ||
    (remove &&
      !current.files.some((f) => f.id === remove && f.version === version))
  )
    return "Materials changed. Refresh before continuing.";
  const args = { p_class: course, p_version: version, p_remove: remove };
  if (action === "remove") {
    if (!remove) return "Select a file.";
    const { error } = await db.rpc("change_class_material", {
      ...args,
      p_file: null,
      p_label: null,
      p_bytes: null,
      p_extension: null,
    });
    if (error) return "Could not remove this file. Refresh and try again.";
  } else {
    const label = material.shape.label.safeParse(form.get("label"));
    const file = form.get("file");
    if (
      !label.success ||
      !(file instanceof File) ||
      !fileInfo.safeParse(file).success
    )
      return "Enter a label and select a file up to 4 MB.";
    const bytes = new Uint8Array(await file.arrayBuffer());
    const extension = inspectMaterial(file, bytes);
    if (!extension)
      return "Choose a valid PDF, JPG, PNG or plain text file without active content.";
    const id = crypto.randomUUID();
    const key = course + "/" + staff.id + "/" + id + "." + extension;
    const bucket = formsService()?.storage.from("class-materials");
    if (!bucket) return "Private storage is unavailable.";
    const upload = await bucket.upload(key, bytes, {
      contentType: formats[extension],
      cacheControl: "0",
      upsert: false,
    });
    if (upload.error) return "Upload failed. Please retry.";
    const { error } = await db.rpc("change_class_material", {
      ...args,
      p_file: id,
      p_label: label.data,
      p_bytes: file.size,
      p_extension: extension,
    });
    if (error) {
      // Only clean up on a confirmed database rejection, never an ambiguous network failure.
      if (error.code && /^[A-Z0-9]{5}$/.test(error.code))
        await bucket.remove([key]);
      return "Unable to attach the file. Refresh the class and try again.";
    }
  }
  revalidatePath("/console/classes/" + course + "/materials");
  revalidatePath("/dashboard/classes");
  return "";
}
