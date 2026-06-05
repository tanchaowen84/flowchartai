import { DEFAULT_AI_ASSISTANT_MODE } from '@/lib/ai-modes';
import type {
  FlowchartAgentEvent,
  FlowchartAgentState,
} from './flowchart-agent-events';

export function createInitialFlowchartAgentState(): FlowchartAgentState {
  return {
    status: 'idle',
    generationId: null,
    messages: [],
    mode: DEFAULT_AI_ASSISTANT_MODE,
    selectedImage: null,
    assistantText: '',
    latestMermaid: null,
    renderedElementCount: null,
    flowchartId: null,
    saveStatus: null,
    warning: null,
    error: null,
  };
}

export function flowchartAgentReducer(
  state: FlowchartAgentState,
  event: FlowchartAgentEvent
): FlowchartAgentState {
  if (
    state.generationId &&
    event.generationId !== state.generationId &&
    event.type !== 'generation.started'
  ) {
    return state;
  }

  if (state.status === 'cancelled' && event.type !== 'generation.started') {
    return state;
  }

  switch (event.type) {
    case 'generation.started':
      return {
        ...createInitialFlowchartAgentState(),
        generationId: event.generationId,
        status: 'preparing_input',
      };
    case 'usage.check.started':
      return { ...state, status: 'checking_usage' };
    case 'usage.check.completed':
      return {
        ...state,
        status: event.allowed === false ? 'limit_reached' : state.status,
      };
    case 'model.request.started':
      return { ...state, status: 'requesting_model' };
    case 'assistant.delta':
      return {
        ...state,
        status: 'streaming_response',
        assistantText: `${state.assistantText}${event.delta}`,
      };
    case 'tool.flowchart.generated':
      return {
        ...state,
        status: 'tool_generated',
        latestMermaid: event.mermaidCode,
      };
    case 'canvas.render.started':
      return { ...state, status: 'rendering_canvas' };
    case 'canvas.render.completed':
      return {
        ...state,
        status: 'canvas_rendered',
        renderedElementCount: event.elementCount,
      };
    case 'canvas.render.failed':
      return {
        ...state,
        status: 'failed',
        error: event.error,
      };
    case 'canvas.save.started':
      return { ...state, status: 'saving_canvas' };
    case 'canvas.save.completed':
      return {
        ...state,
        status: 'canvas_saved',
        flowchartId: event.flowchartId ?? state.flowchartId,
        saveStatus: event.saveStatus ?? 'saved',
      };
    case 'canvas.save.failed':
      return {
        ...state,
        status: 'canvas_rendered',
        saveStatus: 'failed',
        warning: event.error,
      };
    case 'usage.record.started':
      return { ...state, status: 'recording_usage' };
    case 'usage.record.completed':
      return { ...state, status: 'completed' };
    case 'usage.record.failed':
      return {
        ...state,
        status: 'completed',
        warning: event.error,
      };
    case 'generation.completed':
      return { ...state, status: 'completed' };
    case 'generation.cancelled':
      return { ...state, status: 'cancelled' };
    case 'generation.failed':
      return { ...state, status: 'failed', error: event.error };
    default:
      return state;
  }
}
