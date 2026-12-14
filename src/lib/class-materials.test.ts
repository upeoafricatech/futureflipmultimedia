import { it, expect, vi } from "vitest";
import { inspectMaterial, maxBytes, downloadLink } from "./class-materials";
import { downloadMaterial } from "./material-download";
const { rpc, download } = vi.hoisted(() => ({
  rpc: vi.fn(),
  download: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("./supabase/server", () => ({ createClient: () => ({ rpc }) }));
vi.mock("./console-supabase/server", () => ({ createClient: () => ({ rpc }) }));
vi.mock("./verified-forms", () => ({
  formsService: () => ({ storage: { from: () => ({ download }) } }),
}));
it("checks the declared type, size and content before storage", () => {
  const check = (
    content: string,
    name = "sheet.pdf",
    type = "application/pdf",
  ) => {
    const bytes = new TextEncoder().encode(content);
    return inspectMaterial({ name, type, size: bytes.length }, bytes);
  };
  expect(check("%PDF-1.4\n%%EOF")).toBe("pdf");
  expect(check("%PDF-1.4\n/J#53 (alert)\n%%EOF")).toBeNull();
  expect(check("MZ executable")).toBeNull();
  expect(check("<script>", "sheet.txt", "text/plain")).toBeNull();
  expect(check("Shot list", "sheet.txt", "text/plain")).toBe("txt");
  expect(check("a".repeat(maxBytes + 1), "sheet.txt", "text/plain")).toBeNull();
});
it("rechecks access per request including after a download and never fetches an unlisted object", async () => {
  const course = crypto.randomUUID(),
    id = crypto.randomUUID();
  const request = new Request("http://localhost" + downloadLink(course, id));
  const item = {
    id,
    version: null,
    uploaded: new Date().toISOString(),
    bytes: 5,
    extension: "txt",
    label: "Camera basics",
    key: course + "/demo/" + id + ".txt",
  };
  rpc
    .mockResolvedValueOnce({ data: { files: [item] } })
    .mockResolvedValueOnce({ data: null })
    .mockResolvedValueOnce({
      data: { files: [{ ...item, id: crypto.randomUUID() }] },
    });
  download.mockResolvedValue({ data: new Blob(["notes"]) });
  const response = await downloadMaterial(request, false);
  expect(await response.text()).toBe("notes");
  expect(response.headers.get("content-disposition")).toContain(
    "Camera-basics.txt",
  );
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(rpc).toHaveBeenCalledWith("class_materials", {
    p_class: course,
    p_editor: false,
  });
  expect((await downloadMaterial(request, false)).status).toBe(404);
  expect((await downloadMaterial(request, false)).status).toBe(404);
  expect(download).toHaveBeenCalledTimes(1);
});
