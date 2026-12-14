import { afterEach, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { brandAssets } from "./brand";
import { saveBranding } from "@/app/console/(console)/settings/branding";
const db = vi.hoisted(() => ({
  role: "owner",
  update: vi.fn(),
  upload: vi.fn(),
  remove: vi.fn(),
}));
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));
vi.mock("@/lib/cms", () => ({ getStaff: async () => ({ role: db.role }) }));
vi.mock("@/lib/console-supabase/server", () => ({
  createClient: async () => ({
    storage: { from: () => db },
    from: () => ({
      update: (v: unknown) => {
        db.update(v);
        return {
          eq: () => ({
            select: () => ({ single: async () => ({ error: null }) }),
          }),
        };
      },
    }),
  }),
}));
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
  db.role = "owner";
});
it("keeps invalid assets off the site and falls back to packaged icons", () => {
  expect(brandAssets("https://outside.example/logo.png", "../test")).toEqual(
    brandAssets(),
  );
  expect(brandAssets().large).toBe("/icons/futureflip-512.png");
});
function request() {
  const form = new FormData();
  form.set("logo", "brand/123-logo.png");
  form.set("icon", "replace");
  for (const name of ["192", "512", "maskable"]) {
    const blob = readFileSync(
      "public/icons/futureflip-" + (name === "192" ? 192 : 512) + ".png",
    );
    form.set(name, new File([blob], name + ".png", { type: "image/png" }));
  }
  return form;
}
it("rejects non-owners and invalid files before upload", async () => {
  db.role = "editor";
  expect((await saveBranding(request())).error).toBeTruthy();
  db.role = "owner";
  const form = request();
  form.set("192", form.get("512")!);
  expect((await saveBranding(form)).error).toBeTruthy();
  expect(db.upload).not.toHaveBeenCalled();
  expect(db.update).not.toHaveBeenCalled();
});
it("publishes all icon sizes under one version and the uploaded logo", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.org");
  db.upload.mockResolvedValue({ error: null });
  expect((await saveBranding(request())).error).toBeNull();
  const saved = db.update.mock.calls[0][0];
  const brand = brandAssets(saved.logo_path, saved.icon_path);
  const root = "https://example.org/storage/v1/object/public/public-media/";
  expect(brand.logo).toBe(root + "brand/123-logo.png");
  expect([brand.small, brand.large, brand.maskable]).toEqual(
    db.upload.mock.calls.map(([key]) => root + key),
  );
});
it("rolls back incomplete icon sets before activating them", async () => {
  db.upload
    .mockResolvedValueOnce({ error: null })
    .mockResolvedValueOnce({ error: true });
  expect((await saveBranding(request())).error).toBeTruthy();
  expect(db.remove).toHaveBeenCalledTimes(1);
  expect(db.update).not.toHaveBeenCalled();
});
