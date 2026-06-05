import assert from 'node:assert/strict';
import { test } from 'node:test';

async function loadClientMapper() {
  const mod = await import('./flowchart-generation-client').catch((error) => {
    assert.fail(
      `Expected flowchart-generation-client module: ${error.message}`
    );
  });

  assert.equal(typeof mod.mapLegacySseToFlowchartEvent, 'function');
  return mod.mapLegacySseToFlowchartEvent;
}

test('mapLegacySseToFlowchartEvent converts legacy text events to assistant deltas', async () => {
  const mapLegacySseToFlowchartEvent = await loadClientMapper();
  const generationId = 'fg_client_text';

  assert.deepEqual(
    mapLegacySseToFlowchartEvent(
      { type: 'text', content: 'Generating...' },
      generationId
    ),
    {
      type: 'assistant.delta',
      generationId,
      delta: 'Generating...',
    }
  );
});

test('mapLegacySseToFlowchartEvent converts generate_flowchart tool calls', async () => {
  const mapLegacySseToFlowchartEvent = await loadClientMapper();
  const generationId = 'fg_client_tool';

  assert.deepEqual(
    mapLegacySseToFlowchartEvent(
      {
        type: 'tool-call',
        toolName: 'generate_flowchart',
        args: {
          mermaid_code: 'graph TD; A-->B',
          mode: 'replace',
        },
      },
      generationId
    ),
    {
      type: 'tool.flowchart.generated',
      generationId,
      mermaidCode: 'graph TD; A-->B',
      mode: 'replace',
    }
  );
});
