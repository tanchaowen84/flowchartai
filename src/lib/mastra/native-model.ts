/**
 * [INPUT] Configured model, existing key and optional test/billing transport.
 * [OUTPUT] AI SDK 7 OpenAI Responses model for every flowchart agent.
 * [POS] Single provider adapter: OpenAI direct (replaced OpenRouter 2026-12-10).
 * [UPDATE] Verify outbound request options when upgrading provider or Mastra.
 */
import { createOpenAI } from '@ai-sdk/openai';
import { wrapLanguageModel } from 'ai';
import {
  FLOWCHART_REASONING_EFFORT,
  getFlowchartModelForMode,
} from '../ai-models';
import type { AiAssistantMode } from '../ai-modes';

export function getNativeModelForMode(mode: AiAssistantMode): string {
  return mode === 'text_to_flowchart'
    ? process.env.FLOWCHART_NATIVE_TEXT_MODEL || getFlowchartModelForMode(mode)
    : getFlowchartModelForMode(mode);
}

export function createNativeModel(
  mode: AiAssistantMode,
  options?: {
    apiKey?: string;
    fetch?: typeof fetch;
    model?: string;
  }
): ReturnType<typeof wrapLanguageModel> {
  const model = options?.model || getNativeModelForMode(mode);
  const provider = createOpenAI({
    apiKey: options?.apiKey || process.env.OPENAI_API_KEY,
    fetch: options?.fetch,
  });
  return wrapLanguageModel({
    model: provider.responses(model),
    middleware: {
      specificationVersion: 'v4',
      // Set options on the model itself: Mastra does not reliably forward
      // per-call providerOptions. The SDK does not know this model id is a
      // reasoning model, so force it (drops temperature, sends effort).
      transformParams: async ({ params }) => ({
        ...params,
        temperature: undefined,
        topP: undefined,
        // Zod still validates tool input server-side; OpenAI strict mode
        // rejects our schemas because they use optional fields.
        tools: params.tools?.map((tool) =>
          tool.type === 'function' ? { ...tool, strict: undefined } : tool
        ),
        providerOptions: {
          ...params.providerOptions,
          openai: {
            ...(params.providerOptions?.openai ?? {}),
            forceReasoning: true,
            reasoningEffort: FLOWCHART_REASONING_EFFORT,
            reasoningSummary: null,
            store: false,
          },
        },
      }),
    },
  });
}
