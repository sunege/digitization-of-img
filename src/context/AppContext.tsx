import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import type { Action, AppState } from '../types';
import { sampleImage } from '../lib/sampling';
import { quantizeImageData } from '../lib/quantize';

const initialState: AppState = {
  sourceImage: null,
  sourceLabel: null,
  samplingResolution: 16,
  colorMode: 'color',
  quantizationBits: 4,
  selectedPixel: null,
  showGrid: true,
  currentStep: 1,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_IMAGE':
      return {
        ...state,
        sourceImage: action.image,
        sourceLabel: action.label,
        selectedPixel: null,
      };
    case 'SET_RESOLUTION':
      // 画素グリッドが変わるので選択画素はリセット
      return { ...state, samplingResolution: action.value, selectedPixel: null };
    case 'SET_COLOR_MODE':
      return { ...state, colorMode: action.value };
    case 'SET_BITS':
      return { ...state, quantizationBits: action.value };
    case 'SET_PIXEL':
      return { ...state, selectedPixel: action.pixel };
    case 'TOGGLE_GRID':
      return { ...state, showGrid: !state.showGrid };
    case 'SET_STEP':
      return { ...state, currentStep: action.step };
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<Action>;
  /** 標本化後の縮小グリッド ImageData（元画像が無ければ null） */
  sampledImageData: ImageData | null;
  /** 標本化＋量子化後の ImageData（元画像が無ければ null） */
  quantizedImageData: ImageData | null;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // 標本化: 元画像 or 解像度が変われば再計算
  const sampledImageData = useMemo(() => {
    if (!state.sourceImage) return null;
    return sampleImage(state.sourceImage, state.samplingResolution);
  }, [state.sourceImage, state.samplingResolution]);

  // 量子化: 標本化結果 / ビット数 / カラーモードが変われば再計算（パイプライン連結）
  const quantizedImageData = useMemo(() => {
    if (!sampledImageData) return null;
    return quantizeImageData(sampledImageData, state.quantizationBits, state.colorMode);
  }, [sampledImageData, state.quantizationBits, state.colorMode]);

  const value = useMemo<AppContextValue>(
    () => ({ state, dispatch, sampledImageData, quantizedImageData }),
    [state, sampledImageData, quantizedImageData],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
