import { describe, it, expect } from 'vitest';
import { computeDataSize } from '../dataSize';
import { computeSampledSize } from '../sampling';

describe('computeDataSize', () => {
  it('幅×高さ×ビット数で計算する', () => {
    const r = computeDataSize(256, 256, 24);
    expect(r.bits).toBe(256 * 256 * 24);
    expect(r.bytes).toBe(r.bits / 8);
    expect(r.kb).toBeCloseTo(r.bytes / 1024);
  });

  it('ビット数を下げると容量が減る', () => {
    const full = computeDataSize(128, 128, 24);
    const low = computeDataSize(128, 128, 1);
    expect(low.bits).toBeLessThan(full.bits);
    expect(low.bits).toBe(128 * 128);
  });
});

describe('computeSampledSize', () => {
  it('長辺を解像度に合わせアスペクト比を維持する', () => {
    expect(computeSampledSize(800, 400, 64)).toEqual({ width: 64, height: 32 });
    expect(computeSampledSize(400, 800, 64)).toEqual({ width: 32, height: 64 });
  });

  it('正方形はそのまま', () => {
    expect(computeSampledSize(1000, 1000, 128)).toEqual({ width: 128, height: 128 });
  });

  it('最低1pxを保証する', () => {
    const s = computeSampledSize(1000, 10, 8);
    expect(s.width).toBe(8);
    expect(s.height).toBeGreaterThanOrEqual(1);
  });
});
