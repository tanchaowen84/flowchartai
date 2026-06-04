export type AgentResponsePhase =
  | 'idle'
  | 'thinking'
  | 'generating_flowchart'
  | 'rendering'
  | 'saving'
  | 'saved';

const AGENT_PHASE_LABELS: Record<AgentResponsePhase, string | null> = {
  idle: null,
  thinking: 'Thinking...',
  generating_flowchart: 'Generating flowchart...',
  rendering: 'Rendering diagram...',
  saving: 'Saving canvas...',
  saved: 'Saved',
};

export function getAgentPhaseLabel(phase: AgentResponsePhase): string | null {
  return AGENT_PHASE_LABELS[phase];
}

interface ComposerAvailabilityInput {
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface ComposerAvailability {
  showComposer: boolean;
  showLoginPrompt: boolean;
}

export function getComposerAvailability({
  isAuthenticated,
}: ComposerAvailabilityInput): ComposerAvailability {
  return {
    showComposer: isAuthenticated,
    showLoginPrompt: !isAuthenticated,
  };
}

interface ArrayLikeFiles<T> {
  length: number;
  [index: number]: T;
}

interface SingleImageSelection<T> {
  acceptedImage: T | null;
  ignoredImages: T[];
}

export interface FlowchartSaveResult {
  success: boolean;
  error?: string;
  flowchartId?: string;
}

export function selectSingleImage<T>(
  files: ArrayLikeFiles<T> | null
): SingleImageSelection<T> {
  if (!files || files.length === 0) {
    return {
      acceptedImage: null,
      ignoredImages: [],
    };
  }

  return {
    acceptedImage: files[0],
    ignoredImages: Array.from({ length: files.length - 1 }, (_, index) => {
      return files[index + 1];
    }),
  };
}

export async function normalizeFlowchartSaveResult(
  save: () => Promise<FlowchartSaveResult | undefined>
): Promise<FlowchartSaveResult | undefined> {
  try {
    return await save();
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Save failed',
    };
  }
}
