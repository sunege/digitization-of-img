export interface ColorStats {
  /** ユニークな色数 */
  count: number;
  /** 代表的なパレット（最大 maxPalette 色、出現頻度の高い順） */
  palette: { r: number; g: number; b: number; ratio: number }[];
}

/**
 * ImageData 内のユニーク色数と頻度上位のパレットを集計する。
 * 透明(アルファ0)の画素は無視する。
 */
export function analyzeColors(img: ImageData, maxPalette = 256): ColorStats {
  const counts = new Map<number, number>();
  const data = img.data;
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
    counts.set(key, (counts.get(key) ?? 0) + 1);
    total++;
  }
  const palette = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxPalette)
    .map(([key, n]) => ({
      r: (key >> 16) & 0xff,
      g: (key >> 8) & 0xff,
      b: key & 0xff,
      ratio: total > 0 ? n / total : 0,
    }));
  return { count: counts.size, palette };
}
