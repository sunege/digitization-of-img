import styles from './ExplanationArea.module.css';
import { EXPLANATIONS } from '../data/explanations';
import type { StepId } from '../types';

export default function ExplanationArea({ step }: { step: StepId }) {
  const exp = EXPLANATIONS[step];
  return (
    <div className={styles.box}>
      <h2 className={styles.title}>{exp.title}</h2>
      {exp.body.map((p, i) => (
        <p key={i} className={styles.p}>
          {p}
        </p>
      ))}
    </div>
  );
}
