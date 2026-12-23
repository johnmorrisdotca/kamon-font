import { fileName, type Picture, pdfOf, svgOf } from "./picture.ts";

export type Format = "png" | "svg" | "pdf";

const PNG_SCALE = 4;
const MOST_SIDE = 16384;
const MOST_PIXELS = 64_000_000;

function download(blob: Blob, name: string): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 0);
}

async function png(picture: Picture): Promise<Blob | null> {
  const width = picture.width * PNG_SCALE;
  const height = picture.height * PNG_SCALE;
  if (width > MOST_SIDE || height > MOST_SIDE || width * height > MOST_PIXELS) return null;
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgOf(picture))}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")?.drawImage(image, 0, 0, width, height);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}

/** Saves the picture, and says false when it is too large to be made into a PNG. */
export async function save(format: Format, picture: Picture, words: readonly string[]): Promise<boolean> {
  const blob =
    format === "png"
      ? await png(picture)
      : format === "svg"
        ? new Blob([svgOf(picture)], { type: "image/svg+xml" })
        : new Blob([pdfOf(picture)], { type: "application/pdf" });
  if (blob) download(blob, fileName(words, format));
  return blob !== null;
}
