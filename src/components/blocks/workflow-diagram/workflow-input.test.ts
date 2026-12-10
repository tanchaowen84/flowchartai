import { describe, expect, it } from 'vitest';
import { buildWorkflowPrompt } from './workflow-input';

describe('buildWorkflowPrompt', () => {
  it('asks for a workflow diagram and keeps the description verbatim at the end', () => {
    const description =
      'The manager reviews the request. If approved, finance pays.';
    const prompt = buildWorkflowPrompt(description);
    expect(prompt.startsWith('Turn this workflow into')).toBe(true);
    expect(prompt.endsWith(description)).toBe(true);
    expect(prompt).toContain('decision diamonds');
  });
});
