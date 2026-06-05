import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { FlowchartAgentEvent } from './flowchart-agent-events';

async function loadReducer() {
  const mod = await import('./flowchart-agent-reducer').catch((error) => {
    assert.fail(`Expected flowchart-agent-reducer module: ${error.message}`);
  });

  assert.equal(typeof mod.createInitialFlowchartAgentState, 'function');
  assert.equal(typeof mod.flowchartAgentReducer, 'function');

  return mod;
}

test('flowchartAgentReducer completes the happy path', async () => {
  const { createInitialFlowchartAgentState, flowchartAgentReducer } =
    await loadReducer();
  const generationId = 'fg_test_happy_path';
  let state = createInitialFlowchartAgentState();

  const events: FlowchartAgentEvent[] = [
    { type: 'generation.started', generationId },
    { type: 'usage.check.started', generationId },
    { type: 'usage.check.completed', generationId },
    { type: 'model.request.started', generationId },
    { type: 'assistant.delta', generationId, delta: 'Creating diagram...' },
    {
      type: 'tool.flowchart.generated',
      generationId,
      mermaidCode: 'graph TD; A-->B',
      mode: 'replace',
    },
    { type: 'canvas.render.started', generationId },
    { type: 'canvas.render.completed', generationId, elementCount: 2 },
    { type: 'canvas.save.started', generationId },
    { type: 'canvas.save.completed', generationId, saveStatus: 'saved' },
    { type: 'usage.record.started', generationId },
    { type: 'usage.record.completed', generationId },
    { type: 'generation.completed', generationId },
  ];

  for (const event of events) {
    state = flowchartAgentReducer(state, event);
  }

  assert.equal(state.generationId, generationId);
  assert.equal(state.status, 'completed');
});

test('flowchartAgentReducer ignores generationId mismatches', async () => {
  const { createInitialFlowchartAgentState, flowchartAgentReducer } =
    await loadReducer();
  const state = flowchartAgentReducer(createInitialFlowchartAgentState(), {
    type: 'generation.started',
    generationId: 'fg_active',
  });

  const nextState = flowchartAgentReducer(state, {
    type: 'assistant.delta',
    generationId: 'fg_late',
    delta: 'late text',
  });

  assert.deepEqual(nextState, state);
});

test('flowchartAgentReducer ignores late events after cancellation', async () => {
  const { createInitialFlowchartAgentState, flowchartAgentReducer } =
    await loadReducer();
  const generationId = 'fg_cancelled';
  let state = flowchartAgentReducer(createInitialFlowchartAgentState(), {
    type: 'generation.started',
    generationId,
  });

  state = flowchartAgentReducer(state, {
    type: 'generation.cancelled',
    generationId,
  });
  const cancelledState = state;

  state = flowchartAgentReducer(state, {
    type: 'canvas.render.completed',
    generationId,
    elementCount: 3,
  });

  assert.deepEqual(state, cancelledState);
});
