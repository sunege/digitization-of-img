import type { ColorMode, QuantBits } from '../types';

/**
 * 1チャンネル(0-255)を指定ビット数へ量子化する。
 * bits>=8 は無加工。それ以外は離散レベルへ丸めてから 0-255 へ
 * 再スケールし明るさ範囲を維持する（1bit なら 0/255 の2値）。
 */
export function quantizeChannel(value: number, bits: number): number {
  if (bits <= 0) return 0;
  if (bits >= 8) return value;
  const max = (1 << bits) - 1; // 表現可能な最大レベル
  const level = Math.round((value / 255) * max);
  return Math.round((level / max) * 255);
}

/** ITU-R BT.601 相当の輝度 */
export function luminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * 単一画素のRGBを量子化する。
 * - color: R/G/B それぞれを bits ビットで量子化する
 * - grayscale: 輝度を bits ビットで量子化し、全チャンネルへ反映する
 */
export function quantizeRgb(
  r: number,
  g: number,
  b: number,
  bits: QuantBits,
  mode: ColorMode,
): [number, number, number] {
  if (mode === 'grayscale') {
    const y = quantizeChannel(luminance(r, g, b), bits);
    return [y, y, y];
  }
  return [quantizeChannel(r, bits), quantizeChannel(g, bits), quantizeChannel(b, bits)];
}

/** 1画素あたりの総ビット数（color は3チャンネル分） */
export function pixelBitDepth(bits: QuantBits, mode: ColorMode): number {
  return mode === 'color' ? bits * 3 : bits;
}

/** 指定ビット数で表現可能なレベル数（8bit以上は256） */
export function levelCount(bits: number): number {
  return bits >= 8 ? 256 : 1 << bits;
}

/**
 * 指定ビット数で1チャンネルが取りうる段階の一覧。
 * 段階(stage)=0..レベル数-1、値(value)=0-255に再スケールした代表値。
 */
export function channelLevels(bits: number): { stage: number; value: number }[] {
  const n = levelCount(bits);
  const max = n - 1;
  return Array.from({ length: n }, (_, k) => ({
    stage: k,
    value: max === 0 ? 0 : Math.round((k / max) * 255),
  }));
}

/** 0-255 の値が、そのビット数では何段階目に当たるか */
export function valueToStage(value: number, bits: number): number {
  const max = levelCount(bits) - 1;
  return Math.round((Math.max(0, Math.min(255, value)) / 255) * max);
}

/**
 * ImageData 全体を量子化した新しい ImageData を返す（元データは変更しない）。
 */
export function quantizeImageData(
  src: ImageData,
  bits: QuantBits,
  mode: ColorMode,
): ImageData {
  const out = new ImageData(src.width, src.height);
  const s = src.data;
  const d = out.data;
  for (let i = 0; i < s.length; i += 4) {
    const [r, g, b] = quantizeRgb(s[i], s[i + 1], s[i + 2], bits, mode);
    d[i] = r;
    d[i + 1] = g;
    d[i + 2] = b;
    d[i + 3] = s[i + 3]; // アルファは保持
  }
  return out;
}
