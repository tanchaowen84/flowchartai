/**
 * Budget for graph output plus reasoning; reasoning stays private.
 * OpenAI counts reasoning tokens inside max_output_tokens.
 */
export function nativeModelSettings(_model: string): {
  maxOutputTokens: number;
  maxRetries: number;
} {
  return { maxOutputTokens: 16000, maxRetries: 1 };
}
