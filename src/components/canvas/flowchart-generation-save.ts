import type { FlowchartSaveResult } from './ai-chat-sidebar-state';

interface SaveFlowchartGenerationInput {
  generationId: string;
  save: () => Promise<FlowchartSaveResult | undefined>;
}

interface SaveFlowchartGenerationResult extends FlowchartSaveResult {
  generationId: string;
  reusedExistingSave?: boolean;
}

const generationSaveResults = new Map<string, SaveFlowchartGenerationResult>();
const generationSavePromises = new Map<
  string,
  Promise<SaveFlowchartGenerationResult>
>();

export function resetFlowchartGenerationSaveCache(): void {
  generationSaveResults.clear();
  generationSavePromises.clear();
}

export async function saveFlowchartGeneration({
  generationId,
  save,
}: SaveFlowchartGenerationInput): Promise<SaveFlowchartGenerationResult> {
  const existingResult = generationSaveResults.get(generationId);

  if (existingResult) {
    return existingResult;
  }

  const existingPromise = generationSavePromises.get(generationId);

  if (existingPromise) {
    return existingPromise;
  }

  const savePromise = (async () => {
    const saveResult = await save();
    const normalizedResult: SaveFlowchartGenerationResult = {
      generationId,
      success: saveResult?.success ?? true,
      error: saveResult?.error,
      flowchartId: saveResult?.flowchartId,
    };

    if (normalizedResult.success) {
      generationSaveResults.set(generationId, normalizedResult);
    }

    return normalizedResult;
  })().catch((error) => {
    return {
      generationId,
      success: false,
      error: error instanceof Error ? error.message : 'Save failed',
    };
  });

  generationSavePromises.set(generationId, savePromise);

  try {
    return await savePromise;
  } catch (error) {
    return {
      generationId,
      success: false,
      error: error instanceof Error ? error.message : 'Save failed',
    };
  } finally {
    generationSavePromises.delete(generationId);
  }
}
