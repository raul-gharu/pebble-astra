// Pan inside a single continuous painting. Never wrap a building at a seam.
export function port(
  c: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  row: number,
  progress: number,
  rise = 0,
) {
  const x = Math.round(-64 + 62 * Math.sin((1 - progress) * Math.PI * 3));
  c.drawImage(sheet, 0, 432 * row, 768, 432, x, -32 - rise, 640, 360);
}
