interface FlowchartLoadStateInput {
  requestedFlowchartId?: string;
  currentFlowchartId?: string;
  hasLocalScene: boolean;
}

interface ExcalidrawSceneKeyInput extends FlowchartLoadStateInput {
  loadedFlowchartId?: string;
}

export function shouldBlockForFlowchartLoad({
  requestedFlowchartId,
  currentFlowchartId,
  hasLocalScene,
}: FlowchartLoadStateInput): boolean {
  if (!currentFlowchartId) {
    return false;
  }

  if (!requestedFlowchartId && hasLocalScene) {
    return false;
  }

  return true;
}

export function getExcalidrawSceneKey({
  requestedFlowchartId,
  hasLocalScene,
  loadedFlowchartId,
}: ExcalidrawSceneKeyInput): string {
  if (!requestedFlowchartId && hasLocalScene) {
    return 'new';
  }

  return loadedFlowchartId ?? 'new';
}
