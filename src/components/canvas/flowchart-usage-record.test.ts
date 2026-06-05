import assert from 'node:assert/strict';
import { test } from 'node:test';

async function loadUsageRecord() {
  const mod = await import('./flowchart-usage-record').catch((error) => {
    assert.fail(`Expected flowchart-usage-record module: ${error.message}`);
  });

  assert.equal(typeof mod.buildFlowchartUsageRecordPayload, 'function');
  return mod.buildFlowchartUsageRecordPayload;
}

test('buildFlowchartUsageRecordPayload includes generationId and saveStatus', async () => {
  const buildFlowchartUsageRecordPayload = await loadUsageRecord();
  const generationId = 'fg_usage_record';

  const payload = buildFlowchartUsageRecordPayload({
    generationId,
    mode: 'replace',
    mermaidCode: 'graph TD; A-->B',
    elementCount: 2,
    saveStatus: 'failed',
    sourceMode: 'text_to_flowchart',
  });

  assert.equal(payload.generationId, generationId);
  assert.equal(payload.metadata.saveStatus, 'failed');
});
