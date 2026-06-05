import assert from 'node:assert/strict';
import { test } from 'node:test';

async function loadSave() {
  const mod = await import('./flowchart-generation-save').catch((error) => {
    assert.fail(`Expected flowchart-generation-save module: ${error.message}`);
  });

  assert.equal(typeof mod.saveFlowchartGeneration, 'function');
  return mod.saveFlowchartGeneration;
}

test('saveFlowchartGeneration saves the same generationId only once', async () => {
  const saveFlowchartGeneration = await loadSave();
  let saveCount = 0;

  const firstResult = await saveFlowchartGeneration({
    generationId: 'fg_save_once',
    save: async () => {
      saveCount += 1;
      return { success: true, flowchartId: 'flowchart_1' };
    },
  });
  const secondResult = await saveFlowchartGeneration({
    generationId: 'fg_save_once',
    save: async () => {
      saveCount += 1;
      return { success: true, flowchartId: 'flowchart_2' };
    },
  });

  assert.equal(saveCount, 1);
  assert.deepEqual(secondResult, firstResult);
});

test('saveFlowchartGeneration reuses an in-flight save for the same generationId', async () => {
  const saveFlowchartGeneration = await loadSave();
  let saveCount = 0;
  let resolveSave!: (result: { success: true; flowchartId: string }) => void;

  const firstSave = saveFlowchartGeneration({
    generationId: 'fg_in_flight_save',
    save: async () => {
      saveCount += 1;
      return new Promise<{ success: true; flowchartId: string }>((resolve) => {
        resolveSave = resolve;
      });
    },
  });
  const secondSave = saveFlowchartGeneration({
    generationId: 'fg_in_flight_save',
    save: async () => {
      saveCount += 1;
      return { success: true, flowchartId: 'flowchart_duplicate' };
    },
  });

  resolveSave({ success: true, flowchartId: 'flowchart_original' });

  const [firstResult, secondResult] = await Promise.all([
    firstSave,
    secondSave,
  ]);

  assert.equal(saveCount, 1);
  assert.deepEqual(secondResult, firstResult);
  assert.equal(firstResult.flowchartId, 'flowchart_original');
});

test('saveFlowchartGeneration returns failure when save rejects', async () => {
  const saveFlowchartGeneration = await loadSave();

  const result = await saveFlowchartGeneration({
    generationId: 'fg_save_reject',
    save: async () => {
      throw new Error('Autosave failed');
    },
  });

  assert.equal(result.success, false);
  assert.equal(result.error, 'Autosave failed');
});
