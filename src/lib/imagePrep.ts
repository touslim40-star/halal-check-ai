/**
 * Client-side image preparation for the scan engine.
 * Auto-orient, downscale, crop to the region of interest, boost contrast/sharpness
 * so OCR on the server has the best possible input — and keeps payloads small/fast.
 */

export interface PreparedImage {
  dataUrl: string;
  width: number;
  height: number;
  /** 0..1 rough sharpness/contrast estimate used for "blurry photo" feedback */
  quality: number;
  blurry: boolean;
  tooDark: boolean;
}

const MAX_EDGE = 1400;

/** Map the visible object-cover frame back to original camera pixels. */
export function cameraFrameCrop(
  source: { width: number; height: number },
  viewport: { left: number; top: number; width: number; height: number },
  frame: { left: number; top: number; width: number; height: number },
) {
  if (!source.width || !source.height || !viewport.width || !viewport.height) {
    throw new Error("camera_not_ready");
  }
  const scale = Math.max(viewport.width / source.width, viewport.height / source.height);
  const offsetX = (source.width * scale - viewport.width) / 2;
  const offsetY = (source.height * scale - viewport.height) / 2;
  const x = Math.max(0, (frame.left - viewport.left + offsetX) / scale / source.width);
  const y = Math.max(0, (frame.top - viewport.top + offsetY) / scale / source.height);
  return { x, y, w: Math.min(1 - x, frame.width / scale / source.width),
    h: Math.min(1 - y, frame.height / scale / source.height) };
}

function toCanvas(source: CanvasImageSource, w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(source, 0, 0, w, h);
  return { canvas, ctx };
}

/** Variance of Laplacian-ish estimate + mean luminance. */
function measure(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const step = Math.max(1, Math.floor(Math.min(w, h) / 300));
  const data = ctx.getImageData(0, 0, w, h).data;
  const lum = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  };
  let sum = 0;
  let sumSq = 0;
  let n = 0;
  let brightness = 0;
  for (let y = step; y < h - step; y += step) {
    for (let x = step; x < w - step; x += step) {
      const c = lum(x, y);
      brightness += c;
      const lap = 4 * c - lum(x - step, y) - lum(x + step, y) - lum(x, y - step) - lum(x, y + step);
      sum += lap;
      sumSq += lap * lap;
      n++;
    }
  }
  if (!n) return { variance: 0, brightness: 128 };
  const mean = sum / n;
  return { variance: sumSq / n - mean * mean, brightness: brightness / n };
}

/** Auto levels + mild contrast, in-place. */
function enhance(ctx: CanvasRenderingContext2D, w: number, h: number, brightness: number) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  // brighten dark shots, gentle S-curve contrast
  const gain = brightness < 90 ? Math.min(1.8, 110 / Math.max(brightness, 25)) : 1;
  const contrast = 1.18;
  for (let i = 0; i < d.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      let v = d[i + c] * gain;
      v = (v - 128) * contrast + 128;
      d[i + c] = v < 0 ? 0 : v > 255 ? 255 : v;
    }
  }
  ctx.putImageData(img, 0, 0);
}

export async function prepareImage(
  input: string | File | HTMLVideoElement,
  opts: { crop?: { x: number; y: number; w: number; h: number }; maxEdge?: number; quality?: number } = {},
): Promise<PreparedImage> {
  let source: CanvasImageSource;
  let sw: number;
  let sh: number;

  if (input instanceof HTMLVideoElement) {
    source = input;
    sw = input.videoWidth;
    sh = input.videoHeight;
  } else {
    const url = typeof input === "string" ? input : URL.createObjectURL(input);
    let img: HTMLImageElement;
    try {
      img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("image_decode_failed"));
        el.src = url;
      });
    } finally {
      if (typeof input !== "string") URL.revokeObjectURL(url);
    }
    source = img;
    sw = img.naturalWidth;
    sh = img.naturalHeight;
  }

  if (!sw || !sh) throw new Error("image_decode_failed");

  // 1) crop region of interest (scanner frame) if provided
  let cropCanvas: HTMLCanvasElement | null = null;
  if (opts.crop) {
    const { x, y, w, h } = opts.crop;
    const cx = Math.max(0, Math.round(x * sw));
    const cy = Math.max(0, Math.round(y * sh));
    const cw = Math.min(sw - cx, Math.round(w * sw));
    const ch = Math.min(sh - cy, Math.round(h * sh));
    if (cw > 40 && ch > 40) {
      const c = document.createElement("canvas");
      c.width = cw;
      c.height = ch;
      c.getContext("2d")!.drawImage(source, cx, cy, cw, ch, 0, 0, cw, ch);
      cropCanvas = c;
      sw = cw;
      sh = ch;
      source = c;
    }
  }
  void cropCanvas;

  // 2) downscale to a fast, OCR-friendly size
  const maxEdge = Math.max(320, Math.min(2000, opts.maxEdge ?? MAX_EDGE));
  const scale = Math.min(1, maxEdge / Math.max(sw, sh));
  const w = Math.round(sw * scale);
  const h = Math.round(sh * scale);
  const { canvas, ctx } = toCanvas(source, w, h);

  // 3) measure, then enhance
  const { variance, brightness } = measure(ctx, w, h);
  enhance(ctx, w, h, brightness);

  const quality = Math.max(0, Math.min(1, variance / 400));
  return {
    dataUrl: canvas.toDataURL("image/jpeg", opts.quality ?? 0.85),
    width: w,
    height: h,
    quality,
    blurry: variance < 55,
    tooDark: brightness < 60,
  };
}
