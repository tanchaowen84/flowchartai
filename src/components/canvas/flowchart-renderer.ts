import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';

type ConvertMermaidToExcalidraw = (mermaidCode: string) => Promise<{
  success: boolean;
  elements?: any[];
  error?: string;
  details?: string;
}>;

interface RenderFlowchartInput {
  generationId: string;
  mermaidCode: string;
  mode: 'replace' | 'extend';
  excalidrawAPI: ExcalidrawImperativeAPI | null;
  convertMermaidToExcalidraw?: ConvertMermaidToExcalidraw;
}

interface RenderFlowchartResult {
  success: true;
  generationId: string;
  elementCount: number;
  replacedAiElementCount: number;
}

export class FlowchartRenderError extends Error {
  code: string;
  details?: string;
  mermaid?: string;

  constructor(
    code: string,
    message: string,
    details?: string,
    mermaid?: string
  ) {
    super(message);
    this.name = 'FlowchartRenderError';
    this.code = code;
    this.details = details;
    this.mermaid = mermaid;
  }
}

async function defaultConvertMermaidToExcalidraw(mermaidCode: string) {
  const { convertMermaidToExcalidraw } = await import(
    '@/lib/mermaid-converter'
  );

  return convertMermaidToExcalidraw(mermaidCode);
}

function isAiGeneratedElement(element: any): boolean {
  return Boolean(element?.customData?.aiGenerated);
}

function countAiGeneratedElements(elements: any[]): number {
  return elements.filter(isAiGeneratedElement).length;
}

function removeAiGeneratedElements(elements: any[]): any[] {
  return elements.filter((element) => !isAiGeneratedElement(element));
}

export async function renderFlowchartToCanvas({
  generationId,
  mermaidCode,
  mode,
  excalidrawAPI,
  convertMermaidToExcalidraw = defaultConvertMermaidToExcalidraw,
}: RenderFlowchartInput): Promise<RenderFlowchartResult> {
  if (!excalidrawAPI) {
    throw new FlowchartRenderError(
      'canvas_not_ready',
      'Canvas is not ready yet.'
    );
  }

  const result = await convertMermaidToExcalidraw(mermaidCode);

  if (!result.success || !result.elements) {
    throw new FlowchartRenderError(
      'render_failed',
      result.error || 'Failed to convert flowchart.',
      result.details,
      mermaidCode
    );
  }

  const currentElements = [...excalidrawAPI.getSceneElements()];
  const replacedAiElementCount = countAiGeneratedElements(currentElements);
  const baseElements =
    mode === 'replace'
      ? removeAiGeneratedElements(currentElements)
      : currentElements;
  const newElements = [...baseElements, ...result.elements];

  excalidrawAPI.updateScene({
    elements: newElements as any,
    captureUpdate: 'IMMEDIATELY' as any,
  });

  excalidrawAPI.scrollToContent(result.elements as any, {
    fitToContent: true,
    animate: true,
  });

  return {
    success: true,
    generationId,
    elementCount: result.elements.length,
    replacedAiElementCount,
  };
}
