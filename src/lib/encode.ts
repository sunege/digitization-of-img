/** 0-255 の値を 8 桁ゼロ埋めの2進数文字列に変換する */
export function toBinary8(value: number): string {
  const clamped = Math.max(0, Math.min(255, Math.round(value)));
  return clamped.toString(2).padStart(8, '0');
}

/** 非負整数を digits 桁ゼロ埋めの2進数文字列に変換する（段階の符号化用） */
export function toBinaryN(value: number, digits: number): string {
  const v = Math.max(0, Math.round(value));
  return v.toString(2).padStart(digits, '0');
}
