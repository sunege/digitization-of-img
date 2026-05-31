import { describe, it, expect } from 'vitest';
import { toBinary8 } from '../encode';

describe('toBinary8', () => {
  it('要件の例どおりに変換する', () => {
    expect(toBinary8(255)).toBe('11111111');
    expect(toBinary8(128)).toBe('10000000');
    expect(toBinary8(64)).toBe('01000000');
  });

  it('常に8桁ゼロ埋め', () => {
    expect(toBinary8(0)).toBe('00000000');
    expect(toBinary8(1)).toBe('00000001');
  });

  it('範囲外はクランプする', () => {
    expect(toBinary8(-5)).toBe('00000000');
    expect(toBinary8(300)).toBe('11111111');
  });
});
