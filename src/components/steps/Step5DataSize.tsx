import common from './stepCommon.module.css';
import styles from './Step5DataSize.module.css';
import { useApp } from '../../context/AppContext';
import { computeDataSize } from '../../lib/dataSize';
import { pixelBitDepth } from '../../lib/quantize';
import PixelCanvas from '../PixelCanvas';

export default function Step5DataSize() {
  const { state, sampledImageData, quantizedImageData } = useApp();
  if (!state.sourceImage || !sampledImageData) return null;

  const { width, height } = sampledImageData;
  const bitDepth = pixelBitDepth(state.quantizationBits, state.colorMode);
  const size = computeDataSize(width, height, bitDepth);
  const bitDepthLabel =
    state.colorMode === 'color'
      ? `${state.quantizationBits}bit × 3ch = ${bitDepth} bit / 画素`
      : `${bitDepth} bit / 画素`;

  return (
    <div className={common.center}>
      <PixelCanvas imageData={quantizedImageData} displaySize={260} />

      <table className={styles.table}>
        <tbody>
          <tr>
            <th>横画素数</th>
            <td>{width.toLocaleString()} px</td>
          </tr>
          <tr>
            <th>縦画素数</th>
            <td>{height.toLocaleString()} px</td>
          </tr>
          <tr>
            <th>量子化ビット数</th>
            <td>{bitDepthLabel}</td>
          </tr>
          <tr className={styles.result}>
            <th>推定容量</th>
            <td>
              {size.bits.toLocaleString()} bit
              <br />
              {Math.round(size.bytes).toLocaleString()} Byte
              <br />
              {size.kb.toFixed(2)} KB
            </td>
          </tr>
        </tbody>
      </table>

      <div className={styles.formula}>
        <div>
          容量(bit) = 幅 × 高さ × ビット数 = {width} × {height} × {bitDepth} ={' '}
          <b>{size.bits.toLocaleString()} bit</b>
        </div>
        <div>
          容量(Byte) = {size.bits.toLocaleString()} ÷ 8 ={' '}
          <b>{Math.round(size.bytes).toLocaleString()} Byte</b>
        </div>
        <div>
          容量(KB) = {Math.round(size.bytes).toLocaleString()} ÷ 1024 ={' '}
          <b>{size.kb.toFixed(2)} KB</b>
        </div>
      </div>
    </div>
  );
}
