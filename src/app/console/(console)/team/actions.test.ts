import { beforeEach, expect, it, vi } from "vitest";
import { changeStaffRole } from "./actions";

const { staff, update, eq, read } = vi.hoisted(() => ({
  staff: vi.fn(),
  update: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  read: vi.fn(),
}));
vi.mock("@/lib/cms", () => ({ getStaff: staff }));
vi.mock("@/lib/console-supabase/server", () => ({
  createClient: async () => ({
    from: () => ({
      update,
      eq,
      select: vi.fn().mockReturnThis(),
      maybeSingle: read,
    }),
  }),
}));

const request = {
  id: "10000000-0000-4000-8000-000000000002",
  previous: "pending",
  next: "owner",
};
beforeEach(() => {
  vi.clearAllMocks();
  staff.mockResolvedValue({ role: "owner" });
});

it("blocks invalid input and non-owners before writing", async () => {
  await expect(
    changeStaffRole({ ...request, next: "admin" }),
  ).resolves.toBeTruthy();
  staff.mockResolvedValue({ role: "editor" });
  await expect(changeStaffRole(request)).resolves.toBeTruthy();
  expect(update).not.toHaveBeenCalled();
});

it("checks the saved role after a lost response without writing twice", async () => {
  read
    .mockResolvedValueOnce({
      data: null,
      error: { message: "Failed to fetch" },
    })
    .mockResolvedValueOnce({ data: { role: "owner" } });
  await expect(changeStaffRole(request)).resolves.toBeNull();
  expect(update).toHaveBeenCalledTimes(1);
  expect(eq).toHaveBeenCalledWith("id", request.id);
  expect(eq).toHaveBeenCalledWith("role", "pending");
});

it("does not claim success when a concurrent update changed the role", async () => {
  read
    .mockResolvedValueOnce({ data: null })
    .mockResolvedValueOnce({ data: { role: "sales" } });
  await expect(changeStaffRole(request)).resolves.toContain("Another owner");
  expect(update).toHaveBeenCalledTimes(1);
});
