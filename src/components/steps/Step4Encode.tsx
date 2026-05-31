import { useEffect, useRef, useState } from 'react';
import common from './stepCommon.module.css';
import styles from './Step4Encode.module.css';
import { useApp } from '../../context/AppContext';
import PixelCanvas from '../PixelCanvas';
import { toBinaryN } from '../../lib/encode';
import { valueToStage } from '../../lib/quantize';

/** 自動符号化で処理するセル数の上限（はじめのNセル） */
const AUTO_LIMIT = 40;

interface Cell {
  x: number;
  y: number;
}

interface Chunk {
  label: string;
  bin: string;
  color: string;
}

/** 1セルの符号化チャンク（段階をビット数ぶんの2進数で表現） */
function cellChunks(img: ImageData, x: number, y: number, bits: number, mode: 'color' | 'grayscale'): Chunk[] {
  const i = (y * img.width + x) * 4;
  const d = img.data;
  if (mode === 'grayscale') {
    return [{ label: 'V', bin: toBinaryN(valueToStage(d[i], bits), bits), color: '#475569' }];
  }
  return [
    { label: 'R', bin: toBinaryN(valueToStage(d[i], bits), bits), color: '#e53e3e' },
    { label: 'G', bin: toBinaryN(valueToStage(d[i + 1], bits), bits), color: '#38a169' },
    { label: 'B', bin: toBinaryN(valueToStage(d[i + 2], bits), bits), color: '#3182ce' },
  ];
}

export default function Step4Encode() {
  const { state, quantizedImageData } = useApp();
  const { colorMode, quantizationBits: bits } = state;
  const [stack, setStack] = useState<Cell[]>([]);
  const [clicked, setClicked] = useState<Cell | null>(null);
  const raf = useRef<number | null>(null);
  const [running, setRunning] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const cols = quantizedImageData?.width ?? 0;
  const rows = quantizedImageData?.height ?? 0;
  const total = cols * rows;
  const limit = Math.min(total, AUTO_LIMIT);
  const perCell = colorMode === 'color' ? bits * 3 : bits;

  const stop = () => {
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    raf.current = null;
  };

  // 画像・設定が変わったらリセット
  useEffect(() => {
    stop();
    setRunning(false);
    setStack([]);
    setClicked(null);
  }, [quantizedImageData]);
  useEffect(() => stop, []);

  // スタック更新で最下部へスクロール
  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [stack]);

  if (!state.sourceImage || !quantizedImageData) return null;

  const cellOf = (k: number): Cell => ({ x: k % cols, y: Math.floor(k / cols) });

  // クリック：その画素のデータを表示するだけ（スタックには積まない）
  const handleClick = (x: number, y: number) => {
    stop();
    setRunning(false);
    setClicked({ x, y });
  };

  const run = () => {
    stop();
    setClicked(null);
    setStack([]);
    setRunning(true);
    const start = performance.now();
    const dur = 2000;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const count = Math.floor(t * limit);
      setStack(Array.from({ length: count }, (_, k) => cellOf(k)));
      if (t < 1) {
        raf.current = requestAnimationFrame(tick);
      } else {
        setStack(Array.from({ length: limit }, (_, k) => cellOf(k)));
        setRunning(false);
        raf.current = null;
      }
    };
    raf.current = requestAnimationFrame(tick);
  };

  const lastStack = stack.length > 0 ? stack[stack.length - 1] : null;
  const highlight = clicked ?? lastStack;
  const totalBits = stack.length * perCell;

  return (
    <div className={common.center}>
      <PixelCanvas
        imageData={quantizedImageData}
        displaySize={300}
        onPixelClick={handleClick}
        highlight={highlight}
      />
      <p className={common.caption}>画像をクリックすると、その画素のデータ（2進数）を表示します</p>

      {/* クリックした1画素のデータ */}
      <div className={styles.inspector}>
        {clicked ? (
          <>
            <span className={styles.coord}>
              ({clicked.x},{clicked.y})
            </span>
            <span className={styles.bits}>
              {cellChunks(quantizedImageData, clicked.x, clicked.y, bits, colorMode).map((c, j) => (
                <span key={j} className={styles.chunk}>
                  <b style={{ color: c.color }}>{c.label}</b>
                  <code className={styles.bin} style={{ color: c.color }}>
                    {c.bin}
                  </code>
                </span>
              ))}
            </span>
          </>
        ) : (
          <span className={styles.inspectorEmpty}>（画像をクリックしてください）</span>
        )}
      </div>

      {/* 自動符号化（正しい順序でデータをスタック） */}
      <div className={styles.controls}>
        <button className={common.runBtn} onClick={run} disabled={running}>
          {running ? '符号化中…' : `符号化を実行 ▶（先頭${limit}セル）`}
        </button>
        <button
          className={styles.clearBtn}
          onClick={() => {
            stop();
            setRunning(false);
            setStack([]);
          }}
          disabled={stack.length === 0}
        >
          クリア
        </button>
      </div>

      <div className={styles.panel}>
        <div className={styles.panelHead}>
          <span>符号化データ（{colorMode === 'color' ? `R・G・B 各${bits}bit` : `${bits}bit`} / 画素）</span>
          <span className={styles.counter}>
            {stack.length} 画素 ＝ <b>{totalBits.toLocaleString()} bit</b>
          </span>
        </div>
        <div className={styles.list} ref={listRef}>
          {stack.length === 0 ? (
            <div className={styles.empty}>「符号化を実行」で左上から順にデータ化されます</div>
          ) : (
            stack.map((c, i) => (
              <div key={i} className={styles.row}>
                <span className={styles.idx}>{i + 1}</span>
                <span className={styles.coord}>
                  ({c.x},{c.y})
                </span>
                <span className={styles.bits}>
                  {cellChunks(quantizedImageData, c.x, c.y, bits, colorMode).map((ch, j) => (
                    <code key={j} className={styles.bin} style={{ color: ch.color }}>
                      {ch.bin}
                    </code>
                  ))}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
