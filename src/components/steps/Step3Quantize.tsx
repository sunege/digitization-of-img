import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import common from './stepCommon.module.css';
import styles from './Step3Quantize.module.css';
import { useApp } from '../../context/AppContext';
import { useReveal } from '../../hooks/useReveal';
import { analyzeColors } from '../../lib/colorStats';
import { channelLevels, levelCount, valueToStage } from '../../lib/quantize';
import PixelCanvas from '../PixelCanvas';
import RevealCanvas from '../RevealCanvas';

type Channel = 'r' | 'g' | 'b' | 'gray';

function swatchColor(ch: Channel, v: number): string {
  switch (ch) {
    case 'r':
      return `rgb(${v},0,0)`;
    case 'g':
      return `rgb(0,${v},0)`;
    case 'b':
      return `rgb(0,0,${v})`;
    case 'gray':
      return `rgb(${v},${v},${v})`;
  }
}

export default function Step3Quantize() {
  const { state, sampledImageData, quantizedImageData } = useApp();
  const { colorMode, quantizationBits: bits } = state;

  const total = quantizedImageData ? quantizedImageData.width * quantizedImageData.height : 0;
  const { revealed, running, run, reset } = useReveal(total, 2000);
  // 設定変更（量子化結果の更新）で標本化後の表示に戻す
  useEffect(() => {
    reset();
  }, [quantizedImageData, reset]);

  const stats = useMemo(
    () => (quantizedImageData ? analyzeColors(quantizedImageData, 256) : null),
    [quantizedImageData],
  );

  const levels = useMemo(() => channelLevels(bits), [bits]);
  const done = total > 0 && revealed >= total;

  // 色作り用の選択値（0-255）。チャンネルごとに保持。
  const [sel, setSel] = useState<{ r: number | null; g: number | null; b: number | null }>({
    r: null,
    g: null,
    b: null,
  });

  // ビット数 or モードが変わったら選択をリセット
  useEffect(() => {
    setSel({ r: null, g: null, b: null });
  }, [bits, colorMode]);

  if (!state.sourceImage) return null;

  // 使用色をクリック → 各段階を表示（＝そのRGBを選択状態にする）
  const pickColor = (r: number, g: number, b: number) => {
    if (colorMode === 'grayscale') setSel({ r, g: r, b: r });
    else setSel({ r, g, b });
  };

  return (
    <div className={common.center}>
      <div className={common.compare}>
        <div className={common.panel}>
          <PixelCanvas imageData={sampledImageData} displaySize={300} />
          <span className={common.caption}>標本化後（量子化前）</span>
        </div>
        <div className={common.panel}>
          <RevealCanvas
            baseImageData={sampledImageData}
            target={quantizedImageData}
            revealed={revealed}
            displaySize={300}
          />
          <span className={common.caption}>量子化後</span>
          <button className={common.runBtn} onClick={run} disabled={running}>
            {running ? '量子化中…' : done ? '↻ もう一度実行' : '量子化を実行 ▶'}
          </button>
        </div>
      </div>
      <div className={common.stat}>
        {colorMode === 'color' ? 'フルカラー' : 'グレースケール'}・
        <span className={common.strong}>{bits}bit / ch</span>
        ／使用色数 <span className={common.strong}>{stats?.count.toLocaleString() ?? 0} 色</span>
      </div>

      {/* 使用する色（クリックで段階を表示） */}
      {stats && (
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>使用する色（クリックで段階を確認）</h4>
          <div className={styles.palette}>
            {stats.palette.slice(0, 64).map((c, i) => {
              const active = sel.r === c.r && sel.g === c.g && sel.b === c.b;
              return (
                <button
                  key={i}
                  className={`${styles.swatch} ${active ? styles.swatchActive : ''}`}
                  style={{ background: `rgb(${c.r},${c.g},${c.b})` }}
                  title={`rgb(${c.r}, ${c.g}, ${c.b})`}
                  onClick={() => pickColor(c.r, c.g, c.b)}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* 使える色の段階テーブル */}
      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>
          この設定で使える段階（{bits}bit = {levels.length}段階）
          {colorMode === 'color' && ' ／ R・G・B を選ぶと混色を表示'}
        </h4>

        {colorMode === 'color' ? (
          <>
            <div className={styles.channels}>
              <ChannelTable
                label="R（赤）"
                channel="r"
                levels={levels}
                bits={bits}
                selected={sel.r}
                onSelect={(v) => setSel((s) => ({ ...s, r: v }))}
              />
              <ChannelTable
                label="G（緑）"
                channel="g"
                levels={levels}
                bits={bits}
                selected={sel.g}
                onSelect={(v) => setSel((s) => ({ ...s, g: v }))}
              />
              <ChannelTable
                label="B（青）"
                channel="b"
                levels={levels}
                bits={bits}
                selected={sel.b}
                onSelect={(v) => setSel((s) => ({ ...s, b: v }))}
              />
            </div>
            <MixPreview r={sel.r} g={sel.g} b={sel.b} bits={bits} />
          </>
        ) : (
          <>
            <div className={styles.channels}>
              <ChannelTable
                label="輝度"
                channel="gray"
                levels={levels}
                bits={bits}
                selected={sel.r}
                onSelect={(v) => setSel({ r: v, g: v, b: v })}
              />
            </div>
            <GraySelected v={sel.r} bits={bits} />
          </>
        )}
      </div>
    </div>
  );
}

function ChannelTable({
  label,
  channel,
  levels,
  bits,
  selected,
  onSelect,
}: {
  label: string;
  channel: Channel;
  levels: { stage: number; value: number }[];
  bits: number;
  selected: number | null;
  onSelect: (v: number) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLTableRowElement>(null);
  const maxStage = levelCount(bits) - 1;

  // 選択行をスクロール領域の中央へ（ページ全体は動かさない）
  useLayoutEffect(() => {
    const row = rowRef.current;
    const scroll = scrollRef.current;
    if (selected === null || !row || !scroll) return;
    const r = row.getBoundingClientRect();
    const s = scroll.getBoundingClientRect();
    scroll.scrollTop += r.top - s.top - (s.height / 2 - r.height / 2);
  }, [selected]);

  return (
    <div className={styles.channelCol}>
      <div className={styles.channelHead}>{label}</div>
      <div className={styles.tableScroll} ref={scrollRef}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>段階</th>
              <th>見本</th>
            </tr>
          </thead>
          <tbody>
            {levels.map((lv) => {
              const active = selected === lv.value;
              return (
                <tr
                  key={lv.stage}
                  ref={active ? rowRef : undefined}
                  className={active ? styles.rowActive : ''}
                  onClick={() => onSelect(lv.value)}
                >
                  <td>{lv.stage}</td>
                  <td>
                    <span className={styles.cellSwatch} style={{ background: swatchColor(channel, lv.value) }} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {selected !== null && (
        <div className={styles.channelPick}>
          段階 <b>{valueToStage(selected, bits)}</b> / {maxStage}
        </div>
      )}
    </div>
  );
}

function MixPreview({
  r,
  g,
  b,
  bits,
}: {
  r: number | null;
  g: number | null;
  b: number | null;
  bits: number;
}) {
  const rr = r ?? 0;
  const gg = g ?? 0;
  const bb = b ?? 0;
  const ready = r !== null && g !== null && b !== null;
  return (
    <div className={styles.mix}>
      <span className={styles.mixSwatch} style={{ background: `rgb(${rr},${gg},${bb})` }} />
      <div className={styles.mixInfo}>
        <div className={styles.mixTitle}>{ready ? '混色した色' : 'R・G・B を1つずつ選んでください'}</div>
        <div className={styles.mixRow}>
          <Stage name="R" v={r} bits={bits} color="#e53e3e" />
          <Stage name="G" v={g} bits={bits} color="#38a169" />
          <Stage name="B" v={b} bits={bits} color="#3182ce" />
        </div>
      </div>
    </div>
  );
}

function Stage({
  name,
  v,
  bits,
  color,
}: {
  name: string;
  v: number | null;
  bits: number;
  color: string;
}) {
  const maxStage = levelCount(bits) - 1;
  return (
    <span className={styles.stage}>
      <b style={{ color }}>{name}</b>{' '}
      {v === null ? '—' : `段階 ${valueToStage(v, bits)} / ${maxStage}`}
    </span>
  );
}

function GraySelected({ v, bits }: { v: number | null; bits: number }) {
  if (v === null) {
    return <div className={styles.mixTitle}>段階を選ぶ、または使用する色をクリックしてください</div>;
  }
  const maxStage = levelCount(bits) - 1;
  return (
    <div className={styles.mix}>
      <span className={styles.mixSwatch} style={{ background: `rgb(${v},${v},${v})` }} />
      <div className={styles.mixInfo}>
        <div className={styles.mixTitle}>選択した明るさ</div>
        <div className={styles.mixRow}>
          段階 <b>{valueToStage(v, bits)}</b> / {maxStage}
        </div>
      </div>
    </div>
  );
}
