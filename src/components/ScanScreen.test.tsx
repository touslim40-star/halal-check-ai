import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ScanScreen from "./ScanScreen";
import { prepareImage } from "@/lib/imagePrep";
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ lang: "en" }) }));
vi.mock("@/lib/imagePrep", () => ({ prepareImage: vi.fn(), cameraFrameCrop: () => ({ x: 0.2, y: 0.2, w: 0.6, h: 0.6 }) }));
vi.mock("html5-qrcode", () => ({ Html5Qrcode: class {} }));
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
function camera(torch = false) {
  const track = { stop: vi.fn(), getCapabilities: () => ({ torch }), applyConstraints: vi.fn().mockResolvedValue(undefined) };
  vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [track], getVideoTracks: () => [track] }) } });
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  return track;
}
describe("camera controls", () => {
  it("waits for camera image data before enabling capture", async () => {
    camera();
    const { container } = render(<ScanScreen initialMode="photo" onPhoto={vi.fn()} onBarcode={vi.fn()} onClose={vi.fn()} />);
    await act(async () => {});
    const shutter = screen.getByRole("button", { name: "Frame the ingredients list" });
    expect(shutter).toBeDisabled();
    fireEvent.loadedData(container.querySelector("video")!);
    expect(shutter).toBeEnabled();
  });
  it("offers a working flashlight only when the camera supports it", async () => {
    const track = camera(true);
    render(<ScanScreen initialMode="photo" onPhoto={vi.fn()} onBarcode={vi.fn()} onClose={vi.fn()} />);
    const torch = await screen.findByRole("button", { name: "Flashlight" });
    fireEvent.click(torch);
    await waitFor(() => expect(torch).toHaveAttribute("aria-pressed", "true"));
    expect(track.applyConstraints).toHaveBeenCalledWith({ advanced: [{ torch: true }] });
  });
  it("allows retaking a dark photo without submitting it", async () => {
    camera();
    vi.mocked(prepareImage).mockResolvedValue({ dataUrl: "", width: 500, height: 500, quality: 1, blurry: false, tooDark: true });
    const photo = vi.fn();
    const { container } = render(<ScanScreen initialMode="photo" onPhoto={photo} onBarcode={vi.fn()} onClose={vi.fn()} />);
    const video = container.querySelector("video")!;
    Object.defineProperty(video, "videoWidth", { value: 1920 });
    Object.defineProperty(video, "videoHeight", { value: 1080 });
    fireEvent.loadedData(video);
    fireEvent.click(screen.getByRole("button", { name: "Frame the ingredients list" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Too dark");
    expect(photo).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Frame the ingredients list" })).toBeEnabled();
    expect(screen.queryByRole("button", { name: "Flashlight" })).not.toBeInTheDocument();
  });
});
