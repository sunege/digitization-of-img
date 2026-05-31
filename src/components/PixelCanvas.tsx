import { useEffect, useRef } from 'react';

interface PixelCanvasProps {
  /** 表示する画素グリッド */
  imageData?: ImageData | null;
  /** 滑らかに描画する元画像（imageData が無い場合に使用） */
  image?: HTMLImageElement | null;
  /** 表示サイズ（CSSピクセル・正方領域の一辺） */
  displaySize: number;
  /** 格子線を表示するか */
  showGrid?: boolean;
  /** クリックされた画素グリッド座標を通知 */
  onPixelClick?: (x: number, y: number) => void;
  /** 強調表示する画素グリッド座標 */
  highlight?: { x: number; y: number } | null;
}

/**
 * ImageData を最近傍補間で拡大表示する Canvas。
 * 元画像(image)が渡された場合は平滑化して描画する。
 */
export default function PixelCanvas({
  imageData,
  image,
  displaySize,
  showGrid = false,
  onPixelClick,
  highlight,
}: PixelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 描画対象のグリッド寸法
  const gridW = imageData?.width ?? image?.naturalWidth ?? 0;
  const gridH = imageData?.height ?? image?.naturalHeight ?? 0;

  // アスペクト比を維持した表示寸法
  const longEdge = Math.max(gridW, gridH) || 1;
  const dispW = Math.round((gridW / longEdge) * displaySize) || displaySize;
  const dispH = Math.round((gridH / longEdge) * displaySize) || displaySize;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = dispW;
    canvas.height = dispH;
    ctx.clearRect(0, 0, dispW, dispH);

    if (imageData) {
      // 元寸のオフスクリーンに置いてから最近傍で拡大
      const off = document.createElement('canvas');
      off.width = imageData.width;
      off.height = imageData.height;
      off.getContext('2d')!.putImageData(imageData, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, dispW, dispH);
    } else if (image) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(image, 0, 0, dispW, dispH);
    }

    // 格子線（セルが十分大きいときのみ）
    const cell = dispW / (gridW || 1);
    if (showGrid && cell >= 4) {
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= gridW; x++) {
        const px = Math.round(x * cell) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, dispH);
      }
      for (let y = 0; y <= gridH; y++) {
        const py = Math.round(y * (dispH / (gridH || 1))) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(dispW, py);
      }
      ctx.stroke();
    }

    // 選択画素のハイライト
    if (highlight && gridW > 0) {
      const cw = dispW / gridW;
      const ch = dispH / gridH;
      ctx.strokeStyle = '#ff2d55';
      ctx.lineWidth = 2;
      ctx.strokeRect(highlight.x * cw, highlight.y * ch, cw, ch);
    }
  }, [imageData, image, dispW, dispH, gridW, gridH, showGrid, highlight]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onPixelClick || gridW === 0) return;
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    // 表示上の座標 → グリッド座標
    const gx = Math.floor(((e.clientX - rect.left) / rect.width) * gridW);
    const gy = Math.floor(((e.clientY - rect.top) / rect.height) * gridH);
    onPixelClick(
      Math.max(0, Math.min(gridW - 1, gx)),
      Math.max(0, Math.min(gridH - 1, gy)),
    );
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={onPixelClick ? handleClick : undefined}
      style={{
        width: dispW,
        height: dispH,
        maxWidth: '100%',
        imageRendering: 'pixelated',
        background: '#fff',
        border: '1px solid var(--border)',
        borderRadius: 6,
        cursor: onPixelClick ? 'crosshair' : 'default',
      }}
    />
  );
}
