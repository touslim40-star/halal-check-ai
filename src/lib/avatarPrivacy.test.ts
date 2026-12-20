import { describe, expect, it, vi } from "vitest";
import { deleteReplacedAvatar } from "./avatarPrivacy";

describe("replaced avatar privacy", () => {
  it.each(["preset:green", null, "storage:owner/new.png"])("deletes old uploads when changing to %s", async next => {
    const remove = vi.fn().mockResolvedValue({ error: null });
    await deleteReplacedAvatar({ storage: { from: () => ({ remove }) } }, "owner", "storage:owner/old.png", next);
    expect(remove).toHaveBeenCalledWith(["owner/old.png"]);
  });
  it("never deletes another owner's object", async () => {
    const remove = vi.fn();
    await deleteReplacedAvatar({ storage: { from: () => ({ remove }) } }, "owner", "storage:other/photo.png", null);
    expect(remove).not.toHaveBeenCalled();
  });
});