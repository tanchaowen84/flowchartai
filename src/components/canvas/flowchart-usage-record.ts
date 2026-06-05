import type { AiAssistantMode } from '@/lib/ai-modes';
import type { FlowchartSaveStatus } from './agent/flowchart-agent-events';

interface BuildFlowchartUsageRecordPayloadInput {
  generationId: string;
  mode: 'replace' | 'extend';
  mermaidCode: string;
  elementCount: number;
  saveStatus: FlowchartSaveStatus;
  sourceMode: AiAssistantMode;
  flowchartId?: string;
}

export function buildFlowchartUsageRecordPayload({
  generationId,
  mode,
  mermaidCode,
  elementCount,
  saveStatus,
  sourceMode,
  flowchartId,
}: BuildFlowchartUsageRecordPayloadInput) {
  return {
    generationId,
    type: 'flowchart_generation' as const,
    success: true,
    metadata: {
      generationId,
      mode,
      mermaidLength: mermaidCode.length,
      elementCount,
      saveStatus,
      isImageMode: sourceMode === 'image_to_flowchart',
      sourceMode,
      flowchartId,
    },
  };
}
