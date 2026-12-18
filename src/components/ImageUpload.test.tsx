import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ImageUpload from "./ImageUpload";
import { prepareImage } from "@/lib/imagePrep";
vi.mock("@/lib/imagePrep", () => ({ prepareImage: vi.fn() }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ lang: "en", t: (key: string) => key }) }));
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });
describe("photo upload preparation", () => {
  it.each(["gallery", "camera"])("prepares %s photos before sending them for analysis", async (kind) => {
    vi.mocked(prepareImage).mockResolvedValue({ dataUrl: "data:image/jpeg;base64,cHJlcA==", width: 1400, height: 900, quality: 1, blurry: false, tooDark: false });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ blob: async () => new Blob(["prep"]) }));
    const selected = vi.fn();
    const { container } = render(<ImageUpload onImageSelected={selected} onBarcodeClick={vi.fn()} isAnalyzing={false} />);
    const file = new File(["original"], "large.png", { type: "image/png" });
    const input = container.querySelector(kind === "camera" ? "input[capture]" : "input:not([capture])")!;
    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() => expect(selected).toHaveBeenCalledOnce());
    expect(prepareImage).toHaveBeenCalledWith(file);
    expect(selected.mock.calls[0][0].type).toBe("image/jpeg");
    expect(selected.mock.calls[0][1]).toBe("data:image/jpeg;base64,cHJlcA==");
  });
  it("shows a retry message instead of sending an undecodable photo", async () => {
    vi.mocked(prepareImage).mockRejectedValue(new Error("decode"));
    const selected = vi.fn();
    const { container } = render(<ImageUpload onImageSelected={selected} onBarcodeClick={vi.fn()} isAnalyzing={false} />);
    fireEvent.change(container.querySelector("input")!, { target: { files: [new File(["bad"], "bad.jpg")] } });
    expect(await screen.findByRole("alert")).toHaveTextContent("Choose another or retake it");
    expect(selected).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "takePhoto" })).toBeEnabled();
  });
});
