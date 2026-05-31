import { describe, it, expect } from 'vitest';
import { quantizeChannel, quantizeRgb, pixelBitDepth } from '../quantize';

describe('quantizeChannel', () => {
  it('8bit以上は無加工', () => {
    expect(quantizeChannel(173, 8)).toBe(173);
    expect(quantizeChannel(0, 8)).toBe(0);
  });

  it('1bitは0か255に2値化される', () => {
    expect(quantizeChannel(10, 1)).toBe(0);
    expect(quantizeChannel(200, 1)).toBe(255);
  });

  it('端点を保持する', () => {
    for (const bits of [1, 2, 4, 6]) {
      expect(quantizeChannel(0, bits)).toBe(0);
      expect(quantizeChannel(255, bits)).toBe(255);
    }
  });

  it('量子化後の値はそのビット数のレベル数に収まる', () => {
    const seen = new Set<number>();
    for (let v = 0; v <= 255; v++) seen.add(quantizeChannel(v, 2));
    expect(seen.size).toBe(4); // 2bit = 4レベル
  });
});

describe('quantizeRgb', () => {
  it('フルカラー8bitはそのまま', () => {
    expect(quantizeRgb(12, 240, 99, 8, 'color')).toEqual([12, 240, 99]);
  });

  it('フルカラーは各チャンネルを同じビット数で量子化する', () => {
    // 各チャンネル1bit → 0/255 の組み合わせ（最大8色）
    const [r, g, b] = quantizeRgb(200, 100, 30, 1, 'color');
    expect(r).toBe(255);
    expect(g).toBe(0);
    expect(b).toBe(0);
  });

  it('グレースケールは全チャンネルが同値（無彩色）', () => {
    const [r, g, b] = quantizeRgb(200, 50, 10, 4, 'grayscale');
    expect(r).toBe(g);
    expect(g).toBe(b);
  });

  it('グレースケール1bitは白黒2値', () => {
    const [r] = quantizeRgb(200, 200, 200, 1, 'grayscale');
    expect([0, 255]).toContain(r);
  });
});

describe('pixelBitDepth', () => {
  it('フルカラーは3チャンネル分', () => {
    expect(pixelBitDepth(8, 'color')).toBe(24);
    expect(pixelBitDepth(2, 'color')).toBe(6);
  });

  it('グレースケールはそのまま', () => {
    expect(pixelBitDepth(8, 'grayscale')).toBe(8);
    expect(pixelBitDepth(1, 'grayscale')).toBe(1);
  });
});
