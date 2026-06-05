import assert from 'node:assert/strict';
import { test } from 'node:test';

async function loadRenderer() {
  const mod = await import('./flowchart-renderer').catch((error) => {
    assert.fail(`Expected flowchart-renderer module: ${error.message}`);
  });

  assert.equal(typeof mod.renderFlowchartToCanvas, 'function');
  return mod.renderFlowchartToCanvas;
}

test('renderFlowchartToCanvas reports canvas_not_ready when the canvas is missing', async () => {
  const renderFlowchartToCanvas = await loadRenderer();

  const result = await renderFlowchartToCanvas({
    excalidrawAPI: null,
    generationId: 'fg_missing_canvas',
    mermaidCode: 'graph TD; A-->B',
    mode: 'replace',
    convertMermaidToExcalidraw: async () => ({
      success: true,
      elements: [],
    }),
  }).catch((error: { code?: string }) => ({
    success: false,
    error,
  }));

  assert.equal(result.success, false);
  assert.equal(result.error.code, 'canvas_not_ready');
});

test('renderFlowchartToCanvas replace keeps non-AI elements and removes old AI elements', async () => {
  const renderFlowchartToCanvas = await loadRenderer();
  const manualElement = { id: 'manual', customData: {} } as any;
  const oldAiElement = {
    id: 'old-ai',
    customData: { aiGenerated: true },
  } as any;
  const newAiElement = {
    id: 'new-ai',
    customData: { aiGenerated: true },
  } as any;
  let updatedElements: Array<{ id: string }> = [];
  let captureUpdate: unknown;

  const result = await renderFlowchartToCanvas({
    excalidrawAPI: {
      getSceneElements: () => [manualElement, oldAiElement],
      updateScene: (scene: {
        elements?: ReadonlyArray<{ id: string }> | null;
        captureUpdate?: unknown;
      }) => {
        updatedElements = [...(scene.elements ?? [])];
        captureUpdate = scene.captureUpdate;
      },
      scrollToContent: () => undefined,
    } as any,
    generationId: 'fg_replace',
    mermaidCode: 'graph TD; A-->B',
    mode: 'replace',
    convertMermaidToExcalidraw: async () => ({
      success: true,
      elements: [newAiElement],
    }),
  });

  assert.equal(result.success, true);
  assert.deepEqual(
    updatedElements.map((element) => element.id),
    ['manual', 'new-ai']
  );
  assert.equal(captureUpdate, 'IMMEDIATELY');
});
