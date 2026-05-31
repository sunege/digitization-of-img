import { useEffect } from 'react';
import styles from './stepCommon.module.css';
import { useApp } from '../../context/AppContext';
import { useReveal } from '../../hooks/useReveal';
import PixelCanvas from '../PixelCanvas';
import RevealCanvas from '../RevealCanvas';

export default function Step2Sampling() {
  const { state, sampledImageData } = useApp();
  const total = sampledImageData ? sampledImageData.width * sampledImageData.height : 0;
  const { revealed, running, run, reset } = useReveal(total, 2000);

  // 解像度変更（標本化結果の更新）で元画像表示に戻す
  useEffect(() => {
    reset();
  }, [sampledImageData, reset]);

  if (!state.sourceImage) return null;
  const done = total > 0 && revealed >= total;

  return (
    <div className={styles.compare}>
      <div className={styles.panel}>
        <PixelCanvas image={state.sourceImage} displaySize={340} />
        <span className={styles.caption}>元画像</span>
      </div>
      <div className={styles.panel}>
        <RevealCanvas
          baseImage={state.sourceImage}
          target={sampledImageData}
          revealed={revealed}
          displaySize={340}
          showGrid={state.showGrid}
        />
        <span className={styles.caption}>
          標本化後（{state.samplingResolution} 段階・
          {sampledImageData ? `${sampledImageData.width}×${sampledImageData.height}px` : ''}）
        </span>
        <button className={styles.runBtn} onClick={run} disabled={running}>
          {running ? '標本化中…' : done ? '↻ もう一度実行' : '標本化を実行 ▶'}
        </button>
      </div>
    </div>
  );
}
