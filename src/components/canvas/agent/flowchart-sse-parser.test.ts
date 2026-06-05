import assert from 'node:assert/strict';
import { test } from 'node:test';

async function loadSseParser() {
  const mod = await import('./flowchart-sse-parser').catch((error) => {
    assert.fail(`Expected flowchart-sse-parser module: ${error.message}`);
  });

  assert.equal(typeof mod.createFlowchartSseParser, 'function');
  return mod.createFlowchartSseParser;
}

test('createFlowchartSseParser preserves split SSE frames', async () => {
  const createFlowchartSseParser = await loadSseParser();
  const parser = createFlowchartSseParser();

  const first = parser.push('data: {"type":"tool-call","toolName"');
  const second = parser.push(
    ':"generate_flowchart","args":{"mermaid_code":"graph TD; A-->B","mode":"replace"}}\n\n'
  );

  assert.deepEqual(first.events, []);
  assert.equal(second.events.length, 1);
  assert.equal(second.events[0].type, 'tool-call');
  assert.equal(second.events[0].toolName, 'generate_flowchart');
});

test('createFlowchartSseParser emits stream error events and done markers', async () => {
  const createFlowchartSseParser = await loadSseParser();
  const parser = createFlowchartSseParser();

  const result = parser.push(
    'data: {"type":"error","error":"stream failed"}\n\ndata: [DONE]\n\n'
  );

  assert.equal(result.done, true);
  assert.equal(result.events.length, 1);
  assert.equal(result.events[0].type, 'error');
});
