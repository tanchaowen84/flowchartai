import type { FlowchartAgentEvent } from './flowchart-agent-events';

export function mapLegacySseToFlowchartEvent(
  data: any,
  generationId: string
): FlowchartAgentEvent | null {
  if (data.type === 'text' || data.type === 'content') {
    return {
      type: 'assistant.delta',
      generationId,
      delta: data.content ?? '',
    };
  }

  if (
    data.type === 'tool-call' &&
    data.toolName === 'generate_flowchart' &&
    data.args?.mermaid_code
  ) {
    return {
      type: 'tool.flowchart.generated',
      generationId,
      mermaidCode: data.args.mermaid_code,
      mode: data.args.mode === 'extend' ? 'extend' : 'replace',
    };
  }

  return null;
}
