import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  getAgentPhaseLabel,
  getComposerAvailability,
  normalizeFlowchartSaveResult,
  selectSingleImage,
} from './ai-chat-sidebar-state';

test('getAgentPhaseLabel exposes rendering, saving, and saved stages', () => {
  assert.equal(getAgentPhaseLabel('rendering'), 'Rendering diagram...');
  assert.equal(getAgentPhaseLabel('saving'), 'Saving canvas...');
  assert.equal(getAgentPhaseLabel('saved'), 'Saved');
});

test('getComposerAvailability hides the composer and shows login gate for guests', () => {
  assert.deepEqual(
    getComposerAvailability({
      isAuthenticated: false,
      isLoading: false,
    }),
    {
      showComposer: false,
      showLoginPrompt: true,
    }
  );
});

test('getComposerAvailability keeps the composer available for signed-in users', () => {
  assert.deepEqual(
    getComposerAvailability({
      isAuthenticated: true,
      isLoading: false,
    }),
    {
      showComposer: true,
      showLoginPrompt: false,
    }
  );
});

test('selectSingleImage only accepts the first selected image', () => {
  const firstImage = new File(['first'], 'first.png', { type: 'image/png' });
  const secondImage = new File(['second'], 'second.png', {
    type: 'image/png',
  });

  assert.deepEqual(selectSingleImage([firstImage, secondImage]), {
    acceptedImage: firstImage,
    ignoredImages: [secondImage],
  });
});

test('normalizeFlowchartSaveResult converts rejected save callbacks into failed save results', async () => {
  const result = await normalizeFlowchartSaveResult(async () => {
    throw new Error('Autosave failed');
  });

  assert.deepEqual(result, {
    success: false,
    error: 'Autosave failed',
  });
});
