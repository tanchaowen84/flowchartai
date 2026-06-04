import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  getExcalidrawSceneKey,
  shouldBlockForFlowchartLoad,
} from '../excalidraw-wrapper-state';

test('shouldBlockForFlowchartLoad keeps a saved local scene mounted after auto-save creates an id', () => {
  assert.equal(
    shouldBlockForFlowchartLoad({
      requestedFlowchartId: undefined,
      currentFlowchartId: 'saved-flowchart-id',
      hasLocalScene: true,
    }),
    false
  );
});

test('shouldBlockForFlowchartLoad blocks while opening an existing flowchart by id', () => {
  assert.equal(
    shouldBlockForFlowchartLoad({
      requestedFlowchartId: 'existing-flowchart-id',
      currentFlowchartId: 'existing-flowchart-id',
      hasLocalScene: false,
    }),
    true
  );
});

test('getExcalidrawSceneKey keeps new canvas key stable after auto-save creates an id', () => {
  assert.equal(
    getExcalidrawSceneKey({
      requestedFlowchartId: undefined,
      currentFlowchartId: 'saved-flowchart-id',
      hasLocalScene: true,
      loadedFlowchartId: undefined,
    }),
    'new'
  );
});

test('getExcalidrawSceneKey uses the loaded id when opening an existing flowchart', () => {
  assert.equal(
    getExcalidrawSceneKey({
      requestedFlowchartId: 'existing-flowchart-id',
      currentFlowchartId: 'existing-flowchart-id',
      hasLocalScene: false,
      loadedFlowchartId: 'existing-flowchart-id',
    }),
    'existing-flowchart-id'
  );
});
