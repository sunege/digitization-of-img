# CLAUDE.md

高校「情報Ⅰ」向けの**画像デジタル化体験アプリ**。学習者が標本化→量子化→符号化→データサイズを順に体験する。完全クライアントサイド、サーバ不要。要件の原典は `要件.md`。

## コマンド

```bash
npm run dev      # Vite 開発サーバ
npm run build    # tsc（型チェック）+ vite build
npm test         # vitest（lib/ の純粋関数を対象）
```

`tsconfig` は `strict` + `noUnusedLocals`/`noUnusedParameters`。未使用の import/変数はビルドを落とすので残さないこと。`vite.config.ts` は `tsc` の対象外（vitest同梱viteとの型衝突回避のため `include` から除外。`tsc` ではなく vitest が実行時にトランスパイルする）。

## アーキテクチャ

処理は**連結パイプライン**：`元画像 → 標本化 → 量子化 → 符号化/データサイズ`。各段の効果が積み重なる。

- **状態**: `src/context/AppContext.tsx`（Context + useReducer）。`sampledImageData` と `quantizedImageData` は元画像・解像度・ビット数・カラーモードから `useMemo` で派生する唯一の真実。コンポーネントはここから読む。
- **ロジック層 `src/lib/`**: DOM非依存の純粋関数（`sampling` だけは canvas を使う）。テストは `src/lib/__tests__/`。UIより先にここを直す。
- **UI**: `App.tsx`（CSS Grid: ヘッダ → 解説バンド → main[canvas | 設定パネル]）。中央は `CanvasView` が `currentStep` で `steps/StepN*.tsx` を出し分け。右は `SettingsPanel`（ステップ別コントロール）。
- スタイルは CSS Modules（プレーンCSS、追加依存なし）。色は `src/index.css` の CSS変数。

## ドメイン上の重要な約束（変更時に壊しやすい）

- **段階(stage) と 値(value)**: 量子化は「1チャンネルあたり N bit」。表現できるのは `2^N` 段階。STEP3/4 のUIは原則 **段階インデックス**で説明し（`段階 k / 最大`）、0–255 の生の値や8bit2進数は**出さない**（生徒の混乱回避。過去に明示削除した）。
- **符号化のビット幅**: STEP4 は各チャンネルの**段階を N bit の2進数**で表す（`toBinaryN`）。8bit固定ではない。これが STEP5 のデータサイズ `pixelBitDepth = color? bits*3 : bits` と一致する。
- **カラーモード**: `color`＝R/G/B各 N bit、`grayscale`＝輝度を N bit（全chに反映）。`quantizeRgb` 参照。
- **可変レンジ**: `SamplingResolution`・`QuantBits` は型上ただの `number`。標本化は 2–512 の1刻み（+2の累乗プリセット）、量子化は 1–8 bit。`quantize.ts` の関数は任意ビット数（3,5,7等）で正しく動く前提。
- **標本化の代表色**: `sampleImage` は `drawImage`（平滑化ON）の縮小でセル範囲の平均色を取る。UIでも「平均した代表色」と説明している。
- **格子線**: セル表示幅が `4px` 未満（≒解像度85超 @ 表示340px）だと描画しない。`SettingsPanel` がその条件で注記を出す。両者の閾値（340/4）は揃えること。

## アニメーション

- `useReveal(total, 2000ms)`: 走査順に処理済みセル数 `revealed` を 0→total へ進める。STEP2/3 の「実行」ボタンで発火。設定変更時は派生ImageDataが変わるので `useEffect` で `reset()`。
- `RevealCanvas`: ベース（標本化前=元画像／量子化前=標本化後）の上に target セルを走査順で塗る。完成行は1回の `drawImage`、進行中の行だけ個別 `fillRect`（大解像度でも軽い）。
- STEP4: クリックは**単一画素のインスペクタ表示のみ**（順序が崩れスタックが無意味になるためスタックしない）。「符号化を実行」だけが正しい走査順で先頭 `AUTO_LIMIT`(=40) セルをスタックする。

## 検証

ロジック変更は `npm test`。UI/アニメは実機確認（Playwright を `channel:'chrome'` で起動。プロジェクトにブラウザ非同梱、`npx playwright` のキャッシュを使用）。`/verify` スキルが使える。

## 範囲外（将来拡張）

JPEG/PNG圧縮・クイズ・保存は未実装（要件§8）。
