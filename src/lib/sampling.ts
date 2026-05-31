import type { SamplingResolution } from '../types';

export interface SampledSize {
  width: number;
  height: number;
}

/**
 * 長辺を resolution に合わせ、アスペクト比を維持した標本化サイズを求める（純粋関数）。
 * 1px 未満にならないよう各辺は最低 1px を保証する。
 */
export function computeSampledSize(
  srcWidth: number,
  srcHeight: number,
  resolution: SamplingResolution,
): SampledSize {
  if (srcWidth <= 0 || srcHeight <= 0) return { width: 1, height: 1 };
  const longEdge = Math.max(srcWidth, srcHeight);
  const scale = resolution / longEdge;
  return {
    width: Math.max(1, Math.round(srcWidth * scale)),
    height: Math.max(1, Math.round(srcHeight * scale)),
  };
}

/**
 * 元画像を指定解像度へ縮小し、その縮小グリッドの ImageData を返す（標本化）。
 * 縮小描画では平滑化を有効にして代表色をサンプリングする。
 */
export function sampleImage(
  img: HTMLImageElement,
  resolution: SamplingResolution,
): ImageData {
  const { width, height } = computeSampledSize(
    img.naturalWidth || img.width,
    img.naturalHeight || img.height,
    resolution,
  );
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(img, 0, 0, width, height);
  return ctx.getImageData(0, 0, width, height);
}
