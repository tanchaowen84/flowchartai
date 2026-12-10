import { expect, it } from 'vitest';
import { creditsForCalls } from './policy';
import {
  createUsageCollector,
  estimateTaskBudget,
  parseProviderReceipt,
} from './usage-collector';
it('estimates image input without treating encoded bytes as text tokens', () => {
  const image = (url: string) => ({
    messages: [
      { role: 'user', content: [{ type: 'image_url', image_url: { url } }] },
    ],
  });
  const small = estimateTaskBudget(image('data:image/png;base64,AA=='));
  const large = estimateTaskBudget(
    image(`data:image/png;base64,${'A'.repeat(4 * 1024 * 1024)}`)
  );
  expect(large).toBe(small);
  expect(large).toBeLessThanOrEqual(64);
  expect(estimateTaskBudget({ text: 'A'.repeat(100000) })).toBeGreaterThan(64);
});
it('reads final SSE usage without double-counting reasoning', () => {
  const call = parseProviderReceipt(
    'data: {"id":"gen-1","usage":{"prompt_tokens":1000,"completion_tokens":500,"prompt_tokens_details":{"cached_tokens":400},"completion_tokens_details":{"reasoning_tokens":100},"cost":0.002}}\n\ndata: [DONE]\n',
    'deepseek/deepseek-v4-pro'
  );
  expect(call).toMatchObject({
    input: 1000,
    cached: 400,
    output: 500,
    reasoning: 100,
    cost: 0.002,
    generationId: 'gen-1',
  });
});
it('reads OpenAI Responses usage and bills visible output at the mode rate', () => {
  const call = parseProviderReceipt(
    'event: response.created\ndata: {"type":"response.created","response":{"id":"resp_1","usage":null}}\n\nevent: response.completed\ndata: {"type":"response.completed","response":{"id":"resp_1","usage":{"input_tokens":1000,"input_tokens_details":{"cached_tokens":400},"output_tokens":500,"output_tokens_details":{"reasoning_tokens":300}}}}\n\n',
    'gpt-6.2-sol',
    'flowchart-text-2026-12'
  );
  expect(call).toMatchObject({
    model: 'gpt-6.2-sol',
    rate: 'flowchart-text-2026-12',
    input: 1000,
    cached: 400,
    output: 500,
    reasoning: 300,
    generationId: 'resp_1',
  });
  // 600*$2 + 400*$0.10 + 500*$10 per 1M tokens
  expect(call.cost).toBeCloseTo(0.00624, 8);
  // 600*200 + 400*20 + (500-300)*400 = 208000 units -> 3 credits
  expect(creditsForCalls([call])).toBe(3);
});
it('counts each provider call even when the final step is cheaper', async () => {
  let n = 0;
  const collector = createUsageCollector(
    'deepseek/deepseek-v4-pro',
    async () =>
      new Response(
        JSON.stringify({
          id: `gen-${++n}`,
          usage: {
            prompt_tokens: n === 1 ? 100000 : 1000,
            completion_tokens: 500,
            cost: n === 1 ? 0.02 : 0.001,
          },
        })
      )
  );
  await collector.fetch('http://fixture');
  await collector.fetch('http://fixture');
  expect(
    (await collector.finish()).reduce((sum, c) => sum + (c.cost ?? 0), 0)
  ).toBe(0.021);
});
it('refuses unknown/missing usage and does not fabricate a debit', () =>
  expect(() =>
    parseProviderReceipt('data: {"content":"done"}', 'deepseek/deepseek-v4-pro')
  ).toThrow());
