// 共有型定義

/** 量子化ビット数（1チャンネルあたりのビット数。1〜8） */
export type QuantBits = number;

/** 量子化のカラーモード */
export type ColorMode = 'color' | 'grayscale';

/** 標本化解像度（長辺の画素数。2〜512） */
export type SamplingResolution = number;

/** プリセット画像の種類 */
export type PresetId = 'landscape' | 'portrait' | 'illustration' | 'gradient' | 'qrcode';

/** 学習ステップ（1:画像選択 〜 5:データサイズ） */
export type StepId = 1 | 2 | 3 | 4 | 5;

/** クリックで選択された画素 */
export interface SelectedPixel {
  x: number;
  y: number;
  r: number;
  g: number;
  b: number;
}

/** アプリ全体の状態 */
export interface AppState {
  /** STEP1で選択された元画像 */
  sourceImage: HTMLImageElement | null;
  /** 元画像の表示名 */
  sourceLabel: string | null;
  /** 標本化解像度（長辺） */
  samplingResolution: SamplingResolution;
  /** 量子化のカラーモード */
  colorMode: ColorMode;
  /** 量子化ビット数（1チャンネルあたり） */
  quantizationBits: QuantBits;
  /** STEP4で選択中の画素 */
  selectedPixel: SelectedPixel | null;
  /** 格子線表示ON/OFF */
  showGrid: boolean;
  /** 現在のステップ */
  currentStep: StepId;
}

export type Action =
  | { type: 'SET_IMAGE'; image: HTMLImageElement; label: string }
  | { type: 'SET_RESOLUTION'; value: SamplingResolution }
  | { type: 'SET_COLOR_MODE'; value: ColorMode }
  | { type: 'SET_BITS'; value: QuantBits }
  | { type: 'SET_PIXEL'; pixel: SelectedPixel | null }
  | { type: 'TOGGLE_GRID' }
  | { type: 'SET_STEP'; step: StepId };
