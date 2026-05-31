import styles from './SettingsPanel.module.css';
import { useApp } from '../context/AppContext';
import type { ColorMode } from '../types';

// 2の累乗プリセット（スライダーは2〜512を1刻みで可変）
const SAMPLE_PRESETS = [2, 4, 8, 16, 32, 64, 128, 256, 512];
const BIT_VALUES = [1, 2, 3, 4, 5, 6, 7, 8];

// STEP2右Canvasの表示サイズ(340px)で、格子セルが4px未満になると線は描けない
const GRID_DISPLAY_PX = 340;
const GRID_MIN_CELL_PX = 4;
const GRID_MAX_RESOLUTION = Math.floor(GRID_DISPLAY_PX / GRID_MIN_CELL_PX); // = 85

export default function SettingsPanel() {
  const { state } = useApp();

  return (
    <div className={styles.panel}>
      <h2 className={styles.heading}>設定</h2>

      {state.currentStep === 1 && (
        <p className={styles.hint}>
          左の領域から画像を選択してください。プリセット・アップロード・カメラが利用できます。
        </p>
      )}

      {(state.currentStep === 2 || state.currentStep === 5) && <ResolutionControl />}
      {state.currentStep === 2 && <GridControl />}

      {(state.currentStep === 3 || state.currentStep === 4 || state.currentStep === 5) && (
        <>
          <ColorModeControl />
          <BitsControl />
        </>
      )}

      {state.currentStep === 4 && (
        <p className={styles.hint}>
          画像をクリックすると、その画素のデータ（2進数）を表示します。「符号化を実行」で全画素を順にデータ化します。
        </p>
      )}
    </div>
  );
}

function ResolutionControl() {
  const { state, dispatch } = useApp();
  const res = state.samplingResolution;
  return (
    <div className={styles.group}>
      <label className={styles.label}>
        標本化解像度（長辺）
        <span className={styles.value}>{res} 段階</span>
      </label>
      <input
        type="range"
        min={2}
        max={512}
        step={1}
        value={res}
        onChange={(e) => dispatch({ type: 'SET_RESOLUTION', value: Number(e.target.value) })}
        className={styles.slider}
      />
      <div className={styles.scale}>
        <span>粗い (2)</span>
        <span>細かい (512)</span>
      </div>
      <div className={styles.presetRow}>
        {SAMPLE_PRESETS.map((p) => (
          <button
            key={p}
            className={`${styles.presetBtn} ${res === p ? styles.presetActive : ''}`}
            onClick={() => dispatch({ type: 'SET_RESOLUTION', value: p })}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}

function GridControl() {
  const { state, dispatch } = useApp();
  const cannotShow = state.showGrid && state.samplingResolution > GRID_MAX_RESOLUTION;
  return (
    <div className={styles.group}>
      <label className={styles.checkbox}>
        <input
          type="checkbox"
          checked={state.showGrid}
          onChange={() => dispatch({ type: 'TOGGLE_GRID' })}
        />
        格子線を表示
      </label>
      {cannotShow && (
        <p className={styles.note}>
          ※ 解像度が高く（{GRID_MAX_RESOLUTION}段階超）、セルが細かすぎるため格子線は表示されません。
        </p>
      )}
    </div>
  );
}

function ColorModeControl() {
  const { state, dispatch } = useApp();
  const modes: { value: ColorMode; label: string }[] = [
    { value: 'color', label: 'フルカラー' },
    { value: 'grayscale', label: 'グレースケール' },
  ];
  return (
    <div className={styles.group}>
      <span className={styles.label}>カラーモード</span>
      <div className={styles.radios}>
        {modes.map((m) => (
          <label key={m.value} className={styles.radio}>
            <input
              type="radio"
              name="colorMode"
              checked={state.colorMode === m.value}
              onChange={() => dispatch({ type: 'SET_COLOR_MODE', value: m.value })}
            />
            {m.label}
          </label>
        ))}
      </div>
    </div>
  );
}

function BitsControl() {
  const { state, dispatch } = useApp();
  const perPixel =
    state.colorMode === 'color' ? state.quantizationBits * 3 : state.quantizationBits;
  return (
    <div className={styles.group}>
      <span className={styles.label}>
        量子化ビット数
        <span className={styles.value}>1ch あたり</span>
      </span>
      <div className={styles.bits}>
        {BIT_VALUES.map((b) => (
          <button
            key={b}
            className={`${styles.bitBtn} ${state.quantizationBits === b ? styles.bitActive : ''}`}
            onClick={() => dispatch({ type: 'SET_BITS', value: b })}
          >
            {b}
          </button>
        ))}
      </div>
      <p className={styles.note}>
        {state.colorMode === 'color'
          ? `R・G・B を各 ${state.quantizationBits}bit（合計 ${perPixel}bit/画素）`
          : `輝度を ${state.quantizationBits}bit（${perPixel}bit/画素）`}
      </p>
    </div>
  );
}
