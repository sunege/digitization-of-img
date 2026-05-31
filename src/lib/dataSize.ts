export interface DataSizeResult {
  width: number;
  height: number;
  bitDepth: number;
  bits: number;
  bytes: number;
  kb: number;
}

/**
 * 画素数と1画素あたりのビット数から推定データサイズを計算する。
 *   bits  = 幅 × 高さ × ビット数
 *   bytes = bits ÷ 8
 *   kb    = bytes ÷ 1024
 * width/height は標本化後の実画素数、bitDepth は1画素あたりの総ビット数を渡す。
 */
export function computeDataSize(
  width: number,
  height: number,
  bitDepth: number,
): DataSizeResult {
  const bits = width * height * bitDepth;
  const bytes = bits / 8;
  const kb = bytes / 1024;
  return { width, height, bitDepth, bits, bytes, kb };
}
