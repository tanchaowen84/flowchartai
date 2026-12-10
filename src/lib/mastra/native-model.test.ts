import { expect, it } from 'vitest';
import { createNativeModel } from './native-model';

it('sends medium reasoning to the OpenAI Responses API without temperature or strict tools', async () => {
  let url = '';
  let body: any;
  const model = createNativeModel('text_to_flowchart', {
    apiKey: 'test-only',
    fetch: async (input, init) => {
      url = String(input);
      body = JSON.parse(String(init?.body));
      return new Response(
        JSON.stringify({
          id: 'resp_test',
          object: 'response',
          created_at: 1,
          model: 'gpt-6.2-sol',
          status: 'completed',
          output: [
            {
              type: 'message',
              id: 'msg_1',
              role: 'assistant',
              status: 'completed',
              content: [{ type: 'output_text', text: 'ok', annotations: [] }],
            },
          ],
          usage: { input_tokens: 1, output_tokens: 1, total_tokens: 2 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    },
  });
  await model.doGenerate({
    prompt: [
      { role: 'user', content: [{ type: 'text', text: 'test transport' }] },
    ],
    maxOutputTokens: 16000,
    temperature: 0.35,
    tools: [
      {
        type: 'function',
        name: 'generate_flowchart',
        description: 'test',
        inputSchema: { type: 'object', properties: {} },
        strict: true,
      },
    ],
  });
  expect(url).toBe('https://api.openai.com/v1/responses');
  expect(body.model).toBe('gpt-6.2-sol');
  expect(body.reasoning).toEqual({ effort: 'medium' });
  expect(body.temperature).toBeUndefined();
  expect(body.store).toBe(false);
  expect(body.max_output_tokens).toBe(16000);
  expect(body.tools[0].strict).toBeUndefined();
});
