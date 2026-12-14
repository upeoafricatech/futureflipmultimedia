import { z } from "zod";
import { publicMediaUrl } from "./constants";

export const logoPath = z
  .string()
  .max(300)
  .regex(/^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:png|jpe?g|webp)$/i);
export const iconDirectory = z.string().regex(/^brand\/icons\/[0-9a-f-]{36}$/);
export const iconFiles = { "192": 192, "512": 512, maskable: 512 } as const;
export type Brand = ReturnType<typeof brandAssets>;

export function brandAssets(logo?: string | null, icon?: string | null) {
  const dir = iconDirectory.safeParse(icon).data;
  const src = (file: keyof typeof iconFiles) =>
    (dir && publicMediaUrl(dir + "/" + file + ".png")) ||
    "/icons/futureflip-" + iconFiles[file] + ".png";
  return {
    logo: publicMediaUrl(logoPath.safeParse(logo).data),
    small: src("192"),
    large: src("512"),
    maskable: src("maskable"),
  };
}
