import { unifyValuesAuto } from './unifier';
import type { ClusterLinkage, DistanceMetric, RepresentativeStrategy, UnifyOptions } from './unifier';

function showError(msg: string) {
  const errDiv = document.getElementById('error')!;
  errDiv.textContent = msg;
  errDiv.hidden = false;
}

function clearError() {
  const errDiv = document.getElementById('error')!;
  errDiv.textContent = '';
  errDiv.hidden = true;
}

function getInputValue(id: string): string {
  const el = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
  return el.value;
}

function getCheckboxValue(id: string): boolean {
  const el = document.getElementById(id) as HTMLInputElement;
  return el.checked;
}

const resultOutput = document.getElementById('resultOutput') as HTMLTextAreaElement;
const status = document.getElementById('status')!;
const thresholdInput = document.getElementById('distanceThreshold') as HTMLInputElement;
const minClusterSizeInput = document.getElementById('minClusterSize') as HTMLInputElement;

document.getElementById('unifyBtn')?.addEventListener('click', () => {
  clearError();
  status.textContent = '';
  resultOutput.value = '';

  try {
    const valuesText = getInputValue('valuesInput');
    if (!valuesText.trim()) {
      throw new Error('Enter at least one value to unify.');
    }
    const values = valuesText.split('\n').map(v => v.trim());

    const distanceThreshold = thresholdInput.valueAsNumber;
    if (!Number.isFinite(distanceThreshold) || distanceThreshold < 0 || distanceThreshold > 1) {
      throw new Error('Enter a distance threshold between 0 and 1.');
    }

    const minClusterSize = minClusterSizeInput.valueAsNumber;
    if (!Number.isInteger(minClusterSize) || minClusterSize < 1) {
      throw new Error('Enter a whole number of at least 1 for minimum cluster size.');
    }

    const options: UnifyOptions = {
      distanceThreshold,
      distanceMetric: getInputValue('distanceMetric') as DistanceMetric,
      clusterLinkage: getInputValue('clusterLinkage') as ClusterLinkage,
      representativeStrategy: getInputValue('representativeStrategy') as RepresentativeStrategy,
      lowercase: getCheckboxValue('lowercase'),
      stripChars: getInputValue('stripChars'),
      removeInternalChars: getInputValue('removeInternalChars'),
      minClusterSizeForRepresentationChange: minClusterSize,
    };
    const preprocessorCode = getInputValue('preprocessorCode').trim();
    if (preprocessorCode) {
      try {
        options.preprocessor = eval(preprocessorCode);
      } catch (e: any) {
        throw new Error(`Invalid preprocessor code: ${e.message || e}`);
      }
    }

    const result = unifyValuesAuto(values, options);
    resultOutput.value = result.join('\n');
    const changedCount = result.reduce((count, value, index) => count + Number(value !== values[index]), 0);
    const rowLabel = values.length === 1 ? 'row' : 'rows';
    status.textContent = `Processed ${values.length} ${rowLabel}. Changed ${changedCount}.`;
  } catch (e: any) {
    showError(e.message || String(e));
  }
});
