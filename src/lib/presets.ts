import type { PresetId } from '../types';

export const PRESET_SIZE = 512;

export interface PresetDef {
  id: PresetId;
  label: string;
}

export const PRESETS: PresetDef[] = [
  { id: 'landscape', label: '風景' },
  { id: 'portrait', label: '人物' },
  { id: 'illustration', label: 'イラスト' },
  { id: 'gradient', label: 'グラデーション' },
  { id: 'qrcode', label: 'QRコード' },
];

type Ctx = CanvasRenderingContext2D;

/** グラデーション: 滑らかな色階調（量子化の効果が分かりやすい） */
function drawGradient(ctx: Ctx, s: number): void {
  const g = ctx.createLinearGradient(0, 0, s, s);
  g.addColorStop(0, '#ff0066');
  g.addColorStop(0.5, '#6633ff');
  g.addColorStop(1, '#00ccff');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  // 放射状の明暗を重ねて階調を増やす
  const r = ctx.createRadialGradient(s * 0.5, s * 0.4, 0, s * 0.5, s * 0.4, s * 0.8);
  r.addColorStop(0, 'rgba(255,255,255,0.5)');
  r.addColorStop(1, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = r;
  ctx.fillRect(0, 0, s, s);
}

/** QRコード風: 規則的な白黒モジュール（標本化の効果が分かりやすい） */
function drawQrCode(ctx: Ctx, s: number): void {
  const modules = 25;
  const cell = s / modules;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = '#000000';
  // 擬似乱数パターン
  for (let y = 0; y < modules; y++) {
    for (let x = 0; x < modules; x++) {
      if (((x * 13 + y * 7 + x * y) % 5) < 2) {
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }
  }
  // 位置検出パターン（3隅のファインダ）
  const finder = (ox: number, oy: number) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(ox, oy, cell * 7, cell * 7);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(ox + cell, oy + cell, cell * 5, cell * 5);
    ctx.fillStyle = '#000000';
    ctx.fillRect(ox + cell * 2, oy + cell * 2, cell * 3, cell * 3);
  };
  finder(0, 0);
  finder(s - cell * 7, 0);
  finder(0, s - cell * 7);
}

/** イラスト: フラットなベタ塗り図形（少ない色数） */
function drawIllustration(ctx: Ctx, s: number): void {
  ctx.fillStyle = '#aee7ff';
  ctx.fillRect(0, 0, s, s);
  // 太陽
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(s * 0.75, s * 0.25, s * 0.12, 0, Math.PI * 2);
  ctx.fill();
  // 草地
  ctx.fillStyle = '#5ec25e';
  ctx.fillRect(0, s * 0.7, s, s * 0.3);
  // 家
  ctx.fillStyle = '#e8503a';
  ctx.beginPath();
  ctx.moveTo(s * 0.2, s * 0.45);
  ctx.lineTo(s * 0.45, s * 0.45);
  ctx.lineTo(s * 0.325, s * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7f3e3';
  ctx.fillRect(s * 0.22, s * 0.45, s * 0.21, s * 0.25);
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(s * 0.3, s * 0.55, s * 0.06, s * 0.15);
}

/** 風景: 空〜地面の連続的な階調 */
function drawLandscape(ctx: Ctx, s: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, s * 0.7);
  sky.addColorStop(0, '#1e5fb0');
  sky.addColorStop(1, '#bfe3ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, s, s * 0.7);
  // 太陽のにじみ
  const sun = ctx.createRadialGradient(s * 0.7, s * 0.25, 0, s * 0.7, s * 0.25, s * 0.3);
  sun.addColorStop(0, 'rgba(255,245,200,0.95)');
  sun.addColorStop(1, 'rgba(255,245,200,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, s, s * 0.7);
  // 遠景の山
  ctx.fillStyle = '#6f8f6a';
  ctx.beginPath();
  ctx.moveTo(0, s * 0.7);
  ctx.lineTo(s * 0.3, s * 0.4);
  ctx.lineTo(s * 0.55, s * 0.7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#567a52';
  ctx.beginPath();
  ctx.moveTo(s * 0.4, s * 0.7);
  ctx.lineTo(s * 0.75, s * 0.35);
  ctx.lineTo(s, s * 0.7);
  ctx.closePath();
  ctx.fill();
  // 地面の階調
  const ground = ctx.createLinearGradient(0, s * 0.7, 0, s);
  ground.addColorStop(0, '#3f7d3a');
  ground.addColorStop(1, '#1f3d1c');
  ctx.fillStyle = ground;
  ctx.fillRect(0, s * 0.7, s, s * 0.3);
}

/** 人物: 肌色の滑らかな階調と顔パーツ */
function drawPortrait(ctx: Ctx, s: number): void {
  const bg = ctx.createLinearGradient(0, 0, s, s);
  bg.addColorStop(0, '#f0d9c0');
  bg.addColorStop(1, '#c9a98a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);
  // 髪
  ctx.fillStyle = '#3a2a20';
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.45, s * 0.32, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(s * 0.18, s * 0.45, s * 0.64, s * 0.2);
  // 顔（肌の階調）
  const skin = ctx.createRadialGradient(s * 0.5, s * 0.45, s * 0.05, s * 0.5, s * 0.5, s * 0.35);
  skin.addColorStop(0, '#ffe0c2');
  skin.addColorStop(1, '#e0a878');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(s * 0.5, s * 0.52, s * 0.26, s * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  // 目
  ctx.fillStyle = '#2a2018';
  ctx.beginPath();
  ctx.arc(s * 0.4, s * 0.5, s * 0.035, 0, Math.PI * 2);
  ctx.arc(s * 0.6, s * 0.5, s * 0.035, 0, Math.PI * 2);
  ctx.fill();
  // 口
  ctx.strokeStyle = '#a85c4c';
  ctx.lineWidth = s * 0.015;
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.62, s * 0.08, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
}

const DRAWERS: Record<PresetId, (ctx: Ctx, s: number) => void> = {
  gradient: drawGradient,
  qrcode: drawQrCode,
  illustration: drawIllustration,
  landscape: drawLandscape,
  portrait: drawPortrait,
};

/** プリセット画像を生成し、読み込み済みの HTMLImageElement として返す */
export function generatePreset(id: PresetId, size = PRESET_SIZE): Promise<HTMLImageElement> {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  DRAWERS[id](ctx, size);
  return canvasToImage(canvas);
}

/** Canvas を読み込み完了済みの HTMLImageElement に変換する */
export function canvasToImage(canvas: HTMLCanvasElement): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = canvas.toDataURL('image/png');
  });
}

/** File をロード済みの HTMLImageElement に変換する（アップロード用） */
export function fileToImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}
