import styles from './App.module.css';
import { useApp } from './context/AppContext';
import StepNav from './components/StepNav';
import CanvasView from './components/CanvasView';
import SettingsPanel from './components/SettingsPanel';
import ExplanationArea from './components/ExplanationArea';

export default function App() {
  const { state } = useApp();

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>画像のデジタル化体験</h1>
        <StepNav />
      </header>

      <div className={styles.explain}>
        <ExplanationArea step={state.currentStep} />
      </div>

      <main className={styles.main}>
        <section className={styles.canvasArea}>
          <CanvasView />
        </section>
        <aside className={styles.settings}>
          <SettingsPanel />
        </aside>
      </main>
    </div>
  );
}
