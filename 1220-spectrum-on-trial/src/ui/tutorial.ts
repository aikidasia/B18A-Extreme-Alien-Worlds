import type { CrossExamId, GasId } from '../types';

export interface TutorialStepInfo {
  step: number;
  totalSteps: number;
  title: string;
  instruction: string;
  highlightSelector: string;
}

export function getTutorialStep(
  isTutorialCase: boolean,
  activeGases: Set<GasId>,
  completedExams: Set<CrossExamId>,
): TutorialStepInfo | null {
  if (!isTutorialCase) return null;

  const hasO2AndCh4 = activeGases.has('O2') && activeGases.has('CH4');
  if (!hasO2AndCh4) {
    return {
      step: 1,
      totalSteps: 4,
      title: 'Step 1 of 4 • Match the Gas Barcodes',
      instruction:
        'Click both O₂ (Oxygen) and CH₄ (Methane) below the spectrograph to overlay their reference bands and see if they match Veridia-4b’s tall peaks!',
      highlightSelector: '#gas-bar',
    };
  }

  if (!completedExams.has('uv')) {
    return {
      step: 2,
      totalSteps: 4,
      title: 'Step 2 of 4 • Cross-Examine the Host Star',
      instruction:
        'Great match! Remember: Oxygen alone can be faked by harsh UV starlight. Click "Check UV Photolysis" on the Evidence Desk to inspect the star.',
      highlightSelector: '[data-exam="uv"]',
    };
  }

  if (!completedExams.has('disequilibrium')) {
    return {
      step: 3,
      totalSteps: 4,
      title: 'Step 3 of 4 • Test Chemical Disequilibrium',
      instruction:
        'The star is calm! Now click "Check Chemical Disequilibrium" to test whether O₂ and CH₄ coexisting requires active life.',
      highlightSelector: '[data-exam="disequilibrium"]',
    };
  }

  return {
    step: 4,
    totalSteps: 4,
    title: 'Step 4 of 4 • Deliver Your First Ruling',
    instruction:
      'All clues point to life! Select "Certify Biosignature (Life)", choose the matching scientific reason, and click "SLAM GAVEL & RULE"!',
    highlightSelector: '#verdict-panel',
  };
}
