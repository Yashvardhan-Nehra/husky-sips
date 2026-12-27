/** Work on pictures in the browser: shrinking photos before upload, and freeing a logo from its white background. */

const MAX_SIDE = 1600;
const LOGO_SIDE = 600;
const QUALITY = 0.86;
const WHITE = 232;
const SOFT_EDGE = 205;

async function toCanvas(file: File, maxSide: number): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    // An SVG without its own size reports 0: draw it at the largest size instead.
    const width = img.naturalWidth || maxSide;
    const height = img.naturalHeight || maxSide;
    const scale = Math.min(1, maxSide / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('empty picture'))), type, QUALITY));
}

/** A smaller copy that is quick to load. Re-drawing it also drops hidden details such as where it was taken. */
export async function shrinkPhoto(file: File): Promise<Blob> {
  const canvas = await toCanvas(file, MAX_SIDE);
  // JPEG has no transparency, so only photos that were JPEG already stay JPEG.
  return toBlob(canvas, file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp');
}

/**
 * Clears the white around a logo, working inwards from the edges, so white inside the artwork
 * stays. Pictures that already have a transparent background are left alone.
 */
export function clearWhiteEdges(data: Uint8ClampedArray, width: number, height: number): void {
  const seen = new Uint8Array(width * height);
  const queue: number[] = [];
  const visit = (x: number, y: number) => {
    const i = y * width + x;
    if (x < 0 || y < 0 || x >= width || y >= height || seen[i]) return;
    seen[i] = 1;
    const p = i * 4;
    const darkest = Math.min(data[p]!, data[p + 1]!, data[p + 2]!);
    if (data[p + 3] === 0) queue.push(i);
    else if (darkest >= WHITE) {
      data[p + 3] = 0;
      queue.push(i);
    } else if (darkest > SOFT_EDGE) data[p + 3] = Math.round((data[p + 3]! * (WHITE - darkest)) / (WHITE - SOFT_EDGE));
  };
  for (let x = 0; x < width; x++) {
    visit(x, 0);
    visit(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    visit(0, y);
    visit(width - 1, y);
  }
  for (let next = queue.pop(); next !== undefined; next = queue.pop()) {
    const x = next % width;
    const y = (next - x) / width;
    visit(x + 1, y);
    visit(x - 1, y);
    visit(x, y + 1);
    visit(x, y - 1);
  }
}

/** The logo on a transparent background, trimmed to its artwork, as a data URL. */
export async function cutOutLogo(file: File): Promise<string> {
  const canvas = await toCanvas(file, LOGO_SIDE);
  const ctx = canvas.getContext('2d')!;
  const { width, height } = canvas;
  const image = ctx.getImageData(0, 0, width, height);
  clearWhiteEdges(image.data, width, height);

  let [left, top, right, bottom] = [width, height, -1, -1];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (image.data[(y * width + x) * 4 + 3]! < 16) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  if (right < 0) throw new Error('empty picture');
  canvas.width = right - left + 1;
  canvas.height = bottom - top + 1;
  ctx.putImageData(image, -left, -top);
  return canvas.toDataURL('image/png');
}
