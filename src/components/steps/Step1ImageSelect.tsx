import { useEffect, useMemo, useRef, useState } from 'react';
import styles from './Step1ImageSelect.module.css';
import { useApp } from '../../context/AppContext';
import { PRESETS, generatePreset, fileToImage, canvasToImage } from '../../lib/presets';
import { sampleImage } from '../../lib/sampling';
import { analyzeColors } from '../../lib/colorStats';
import PixelCanvas from '../PixelCanvas';

export default function Step1ImageSelect() {
  const { state, dispatch } = useApp();
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [cameraOn, setCameraOn] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // プリセットのサムネイルを生成
  useEffect(() => {
    let alive = true;
    Promise.all(
      PRESETS.map(async (p) => {
        const img = await generatePreset(p.id, 128);
        return [p.id, img.src] as const;
      }),
    ).then((entries) => {
      if (alive) setThumbs(Object.fromEntries(entries));
    });
    return () => {
      alive = false;
    };
  }, []);

  const selectPreset = async (id: (typeof PRESETS)[number]['id'], label: string) => {
    const img = await generatePreset(id);
    dispatch({ type: 'SET_IMAGE', image: img, label });
  };

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = await fileToImage(file);
    dispatch({ type: 'SET_IMAGE', image: img, label: `アップロード: ${file.name}` });
  };

  // 推定色数（縮小版で見積もり）
  const info = useMemo(() => {
    if (!state.sourceImage) return null;
    const w = state.sourceImage.naturalWidth || state.sourceImage.width;
    const h = state.sourceImage.naturalHeight || state.sourceImage.height;
    const small = sampleImage(state.sourceImage, 256);
    const { count } = analyzeColors(small);
    return { w, h, count };
  }, [state.sourceImage]);

  return (
    <div className={styles.wrap}>
      <h3 className={styles.heading}>プリセット画像</h3>
      <div className={styles.presets}>
        {PRESETS.map((p) => (
          <button key={p.id} className={styles.preset} onClick={() => selectPreset(p.id, p.label)}>
            {thumbs[p.id] ? (
              <img src={thumbs[p.id]} alt={p.label} className={styles.thumb} />
            ) : (
              <div className={styles.thumbPlaceholder} />
            )}
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      <h3 className={styles.heading}>その他の方法</h3>
      <div className={styles.actions}>
        <button className={styles.action} onClick={() => fileRef.current?.click()}>
          画像をアップロード
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={onUpload}
        />
        <button className={styles.action} onClick={() => setCameraOn((v) => !v)}>
          {cameraOn ? 'カメラを閉じる' : 'カメラで撮影'}
        </button>
      </div>

      {cameraOn && (
        <CameraCapture
          onCapture={async (canvas) => {
            const img = await canvasToImage(canvas);
            dispatch({ type: 'SET_IMAGE', image: img, label: 'カメラ撮影' });
            setCameraOn(false);
          }}
        />
      )}

      {state.sourceImage && info && (
        <div className={styles.preview}>
          <h3 className={styles.heading}>選択中の画像</h3>
          <PixelCanvas image={state.sourceImage} displaySize={320} />
          <dl className={styles.meta}>
            <div>
              <dt>名称</dt>
              <dd>{state.sourceLabel}</dd>
            </div>
            <div>
              <dt>解像度</dt>
              <dd>
                {info.w} × {info.h} px
              </dd>
            </div>
            <div>
              <dt>推定色数</dt>
              <dd>{info.count.toLocaleString()} 色</dd>
            </div>
          </dl>
          <p className={styles.hint}>
            画像を選んだら、上のナビゲーションから「標本化」へ進みましょう。
          </p>
        </div>
      )}
    </div>
  );
}

function CameraCapture({ onCapture }: { onCapture: (c: HTMLCanvasElement) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' } })
      .then((s) => {
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play();
        }
      })
      .catch(() => setError('カメラを利用できませんでした。'));
    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const capture = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')!.drawImage(video, 0, 0);
    onCapture(canvas);
  };

  if (error) return <p className={styles.error}>{error}</p>;

  return (
    <div className={styles.camera}>
      <video ref={videoRef} className={styles.video} playsInline muted />
      <button className={styles.action} onClick={capture}>
        この瞬間を撮影
      </button>
    </div>
  );
}
