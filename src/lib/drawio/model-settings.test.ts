import { expect, it } from 'vitest';
import { nativeModelSettings } from './model-settings';

it('reserves room for reasoning plus visible XML output', () => {
  expect(nativeModelSettings('gpt-6.2-sol').maxOutputTokens).toBe(16000);
});
