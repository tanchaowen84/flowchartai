import { afterEach, describe, expect, it, vi } from 'vitest';
import { FLOWCHART_AI_MODEL, getFlowchartModelForMode } from './ai-models';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('flowchart model routing', () => {
  it('uses one OpenAI model for text and image by default', () => {
    expect(getFlowchartModelForMode('text_to_flowchart')).toBe(
      FLOWCHART_AI_MODEL
    );
    expect(getFlowchartModelForMode('image_to_flowchart')).toBe(
      FLOWCHART_AI_MODEL
    );
  });

  it('still honours per-mode env overrides', () => {
    vi.stubEnv('FLOWCHART_IMAGE_MODEL', 'custom-vision');
    expect(getFlowchartModelForMode('image_to_flowchart')).toBe(
      'custom-vision'
    );
  });
});
