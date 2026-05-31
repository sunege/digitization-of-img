import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * 0→total を duration ミリ秒かけて進めるアニメーション。
 * revealed は「走査順に処理済みのセル数」を表す。
 * セル数が多いときは1フレームで複数セル（=複数行）進む。
 */
export function useReveal(total: number, duration = 2000) {
  const [revealed, setRevealed] = useState(0);
  const [running, setRunning] = useState(false);
  const raf = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (raf.current !== null) cancelAnimationFrame(raf.current);
    raf.current = null;
  }, []);

  const reset = useCallback(() => {
    stop();
    setRunning(false);
    setRevealed(0);
  }, [stop]);

  const run = useCallback(() => {
    stop();
    if (total <= 0) return;
    setRunning(true);
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setRevealed(Math.floor(t * total));
      if (t < 1) {
        raf.current = requestAnimationFrame(tick);
      } else {
        setRevealed(total);
        setRunning(false);
        raf.current = null;
      }
    };
    raf.current = requestAnimationFrame(tick);
  }, [total, duration, stop]);

  useEffect(() => stop, [stop]);

  return { revealed, running, run, reset };
}
