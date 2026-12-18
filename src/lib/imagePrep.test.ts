import { describe, expect, it } from "vitest";
import { cameraFrameCrop } from "./imagePrep";

describe("camera frame crop", () => {
  it("maps a portrait phone frame into a landscape camera without losing centered ingredients", () => {
    const crop = cameraFrameCrop({ width: 1920, height: 1080 },
      { left: 0, top: 0, width: 400, height: 800 },
      { left: 40, top: 240, width: 320, height: 320 });
    expect(crop.x).toBeCloseTo(0.3875);
    expect(crop.y).toBeCloseTo(0.3);
    expect(crop.w).toBeCloseTo(0.225);
    expect(crop.h).toBeCloseTo(0.4);
  });
  it("accounts for vertical cropping and viewport offsets on landscape screens", () => {
    const crop = cameraFrameCrop({ width: 1080, height: 1920 },
      { left: 10, top: 20, width: 800, height: 400 },
      { left: 210, top: 120, width: 400, height: 200 });
    expect(crop.x).toBeCloseTo(0.25);
    expect(crop.y).toBeCloseTo(0.4296875);
    expect(crop.w).toBeCloseTo(0.5);
    expect(crop.h).toBeCloseTo(0.140625);
  });
  it("does not capture before camera dimensions are ready", () => {
    expect(() => cameraFrameCrop({ width: 0, height: 0 },
      { left: 0, top: 0, width: 400, height: 800 },
      { left: 40, top: 240, width: 320, height: 320 })).toThrow("camera_not_ready");
  });
});
