const MAX_TILT_DEGREES = 2;

/** A slight sticker tilt between −2° and 2° that stays the same for a given product id. */
export function stickerTilt(id: string): number {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  const unit = (Math.abs(hash) % 1001) / 1000; // 0 … 1
  return Math.round((unit * 2 - 1) * MAX_TILT_DEGREES * 10) / 10;
}
