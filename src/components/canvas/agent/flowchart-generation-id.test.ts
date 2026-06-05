import assert from 'node:assert/strict';
import { test } from 'node:test';

async function loadGenerationId() {
  const mod = await import('./flowchart-generation-id').catch((error) => {
    assert.fail(`Expected flowchart-generation-id module: ${error.message}`);
  });

  assert.equal(typeof mod.createFlowchartGenerationId, 'function');
  return mod.createFlowchartGenerationId;
}

test('createFlowchartGenerationId uses fg_ prefix and returns unique ids', async () => {
  const createFlowchartGenerationId = await loadGenerationId();
  const ids = Array.from({ length: 20 }, () => createFlowchartGenerationId());

  for (const id of ids) {
    assert.match(id, /^fg_/);
  }

  assert.equal(new Set(ids).size, ids.length);
});
