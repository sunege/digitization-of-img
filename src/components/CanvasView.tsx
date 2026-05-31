import { useApp } from '../context/AppContext';
import Step1ImageSelect from './steps/Step1ImageSelect';
import Step2Sampling from './steps/Step2Sampling';
import Step3Quantize from './steps/Step3Quantize';
import Step4Encode from './steps/Step4Encode';
import Step5DataSize from './steps/Step5DataSize';

export default function CanvasView() {
  const { state } = useApp();
  switch (state.currentStep) {
    case 1:
      return <Step1ImageSelect />;
    case 2:
      return <Step2Sampling />;
    case 3:
      return <Step3Quantize />;
    case 4:
      return <Step4Encode />;
    case 5:
      return <Step5DataSize />;
  }
}
