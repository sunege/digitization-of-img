import { useLayoutEffect, useRef } from 'react';

interface RevealCanvasProps {
  /** 処理前のベース画像（標本化前の元画像など。滑らかに描画） */
  baseImage?: HTMLImageElement | null;
  /** 処理前のベース画像データ（標本化後の画像など。最近傍で描画） */
  baseImageData?: ImageData | null;
  /** 処理後のターゲット（標本化後 or 量子化後）。グリッド寸法もこれに従う */
  target: ImageData | null;
  /** 走査順に処理済みのセル数（0=ベースのまま、total=全てtarget） */
  revealed: number;
  /** 表示サイズ（CSSピクセル・長辺） */
  displaySize: number;
  showGrid?: boolean;
}

/**
 * ベース画像の上に、ターゲットのセルを左上から走査順に塗り重ねていくCanvas。
 * revealed を増やすと「処理が進んでいく」アニメーションになる。
 */
export default function RevealCanvas({
  baseImage,
  baseImageData,
  target,
  revealed,
  displaySize,
  showGrid = false,
}: RevealCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  const cols = target?.width ?? 0;
  const rows = target?.height ?? 0;
  const longEdge = Math.max(cols, rows) || 1;
  const dispW = Math.round((cols / longEdge) * displaySize) || displaySize;
  const dispH = Math.round((rows / longEdge) * displaySize) || displaySize;

  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas || !target) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = dispW;
    canvas.height = dispH;
    ctx.clearRect(0, 0, dispW, dispH);

    // 1) ベースを全面描画
    if (baseImageData) {
      const off = document.createElement('canvas');
      off.width = baseImageData.width;
      off.height = baseImageData.height;
      off.getContext('2d')!.putImageData(baseImageData, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, dispW, dispH);
    } else if (baseImage) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(baseImage, 0, 0, dispW, dispH);
    }

    // 2) 処理済み領域（走査順の先頭 revealed セル）を target で塗る
    const cellW = dispW / cols;
    const cellH = dispH / rows;
    const fullRows = Math.floor(revealed / cols);
    const remainder = revealed - fullRows * cols;

    const tgt = document.createElement('canvas');
    tgt.width = cols;
    tgt.height = rows;
    tgt.getContext('2d')!.putImageData(target, 0, 0);
    ctx.imageSmoothingEnabled = false;

    if (fullRows > 0) {
      // 完成済みの行はまとめて1回のdrawImageで（高速）
      ctx.drawImage(tgt, 0, 0, cols, fullRows, 0, 0, dispW, fullRows * cellH);
    }
    if (remainder > 0) {
      // 途中の行は残りセルだけ個別に塗る
      const d = target.data;
      const y = fullRows;
      for (let x = 0; x < remainder; x++) {
        const i = (y * cols + x) * 4;
        ctx.fillStyle = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`;
        ctx.fillRect(x * cellW, y * cellH, Math.ceil(cellW), Math.ceil(cellH));
      }
    }

    // 3) 格子線
    if (showGrid && cellW >= 4) {
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x <= cols; x++) {
        const px = Math.round(x * cellW) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, dispH);
      }
      for (let y = 0; y <= rows; y++) {
        const py = Math.round(y * cellH) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(dispW, py);
      }
      ctx.stroke();
    }
  }, [baseImage, baseImageData, target, revealed, dispW, dispH, cols, rows, showGrid]);

  return (
    <canvas
      ref={ref}
      style={{
        width: dispW,
        height: dispH,
        maxWidth: '100%',
        imageRendering: 'pixelated',
        background: '#fff',
        border: '1px solid var(--border)',
        borderRadius: 6,
      }}
    />
  );
}
