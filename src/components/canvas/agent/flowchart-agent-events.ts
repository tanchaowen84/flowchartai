import type { AiAssistantMode } from '@/lib/ai-modes';

export type FlowchartAgentStatus =
  | 'idle'
  | 'preparing_input'
  | 'checking_usage'
  | 'requesting_model'
  | 'streaming_response'
  | 'tool_generated'
  | 'rendering_canvas'
  | 'canvas_rendered'
  | 'saving_canvas'
  | 'canvas_saved'
  | 'recording_usage'
  | 'completed'
  | 'cancelled'
  | 'failed'
  | 'limit_reached'
  | 'login_required';

export interface FlowchartAgentError {
  code: string;
  message: string;
  details?: string;
}

export type FlowchartSaveStatus = 'saved' | 'failed' | 'skipped';

export type FlowchartAgentEvent =
  | { type: 'generation.started'; generationId: string }
  | { type: 'usage.check.started'; generationId: string }
  | {
      type: 'usage.check.completed';
      generationId: string;
      allowed?: boolean;
    }
  | { type: 'model.request.started'; generationId: string }
  | { type: 'assistant.delta'; generationId: string; delta: string }
  | {
      type: 'tool.flowchart.generated';
      generationId: string;
      mermaidCode: string;
      mode: 'replace' | 'extend';
    }
  | { type: 'canvas.render.started'; generationId: string }
  | {
      type: 'canvas.render.completed';
      generationId: string;
      elementCount: number;
    }
  | {
      type: 'canvas.render.failed';
      generationId: string;
      error: FlowchartAgentError;
    }
  | { type: 'canvas.save.started'; generationId: string }
  | {
      type: 'canvas.save.completed';
      generationId: string;
      flowchartId?: string;
      saveStatus?: FlowchartSaveStatus;
    }
  | {
      type: 'canvas.save.failed';
      generationId: string;
      error: FlowchartAgentError;
    }
  | { type: 'usage.record.started'; generationId: string }
  | { type: 'usage.record.completed'; generationId: string }
  | {
      type: 'usage.record.failed';
      generationId: string;
      error: FlowchartAgentError;
    }
  | { type: 'generation.completed'; generationId: string }
  | { type: 'generation.cancelled'; generationId: string }
  | {
      type: 'generation.failed';
      generationId: string;
      error: FlowchartAgentError;
    };

export interface FlowchartAgentMessage {
  role: 'user' | 'assistant';
  content: unknown;
}

export interface FlowchartAgentState {
  status: FlowchartAgentStatus;
  generationId: string | null;
  messages: FlowchartAgentMessage[];
  mode: AiAssistantMode;
  selectedImage: unknown | null;
  assistantText: string;
  latestMermaid: string | null;
  renderedElementCount: number | null;
  flowchartId: string | null;
  saveStatus: FlowchartSaveStatus | null;
  warning: FlowchartAgentError | null;
  error: FlowchartAgentError | null;
}
