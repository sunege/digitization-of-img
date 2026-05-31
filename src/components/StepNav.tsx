import styles from './StepNav.module.css';
import { useApp } from '../context/AppContext';
import type { StepId } from '../types';

const STEPS: { id: StepId; label: string }[] = [
  { id: 1, label: '画像選択' },
  { id: 2, label: '標本化' },
  { id: 3, label: '量子化' },
  { id: 4, label: '符号化' },
  { id: 5, label: 'データサイズ' },
];

export default function StepNav() {
  const { state, dispatch } = useApp();
  const hasImage = state.sourceImage !== null;

  return (
    <nav className={styles.nav}>
      {STEPS.map((s) => {
        const disabled = s.id > 1 && !hasImage;
        const active = state.currentStep === s.id;
        return (
          <button
            key={s.id}
            className={`${styles.step} ${active ? styles.active : ''}`}
            disabled={disabled}
            onClick={() => dispatch({ type: 'SET_STEP', step: s.id })}
            title={disabled ? '先に画像を選択してください' : undefined}
          >
            <span className={styles.num}>{s.id}</span>
            <span>{s.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
