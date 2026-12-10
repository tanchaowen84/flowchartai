import type { AiAssistantMode } from '@/lib/ai-modes';

/** One OpenAI model for text and image flowcharts (owner decision 2026-12-10). */
export const FLOWCHART_AI_MODEL = 'gpt-6.2-sol';
export const FLOWCHART_REASONING_EFFORT = 'medium';
export const TEXT_TO_FLOWCHART_MODEL = FLOWCHART_AI_MODEL;
export const IMAGE_TO_FLOWCHART_MODEL = FLOWCHART_AI_MODEL;

export function getFlowchartModelForMode(mode: AiAssistantMode): string {
  if (mode === 'image_to_flowchart') {
    return process.env.FLOWCHART_IMAGE_MODEL || IMAGE_TO_FLOWCHART_MODEL;
  }

  return process.env.FLOWCHART_TEXT_MODEL || TEXT_TO_FLOWCHART_MODEL;
}
