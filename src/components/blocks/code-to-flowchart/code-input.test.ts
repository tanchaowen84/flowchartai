import { describe, expect, it } from 'vitest';
import { buildCodePrompt } from './code-input';

describe('buildCodePrompt', () => {
  it('names the language and keeps the code verbatim at the end', () => {
    const code = 'for i in range(3):\n    print(i)';
    const prompt = buildCodePrompt('Python', code);
    expect(prompt.startsWith('Convert this Python code')).toBe(true);
    expect(prompt.endsWith(code)).toBe(true);
    expect(prompt).toContain('decision diamonds');
  });
});
