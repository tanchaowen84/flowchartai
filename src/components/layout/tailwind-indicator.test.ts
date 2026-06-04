import assert from 'node:assert/strict';
import { test } from 'node:test';

type TailwindIndicatorEnv = {
  NODE_ENV?: string;
  NEXT_PUBLIC_SHOW_TAILWIND_INDICATOR?: string;
};

type ShouldShowTailwindIndicator = (env: TailwindIndicatorEnv) => boolean;

async function loadShouldShowTailwindIndicator(): Promise<ShouldShowTailwindIndicator> {
  const mod = (await import('./tailwind-indicator')) as {
    shouldShowTailwindIndicator?: ShouldShowTailwindIndicator;
    default?: {
      shouldShowTailwindIndicator?: ShouldShowTailwindIndicator;
    };
  };

  const helper =
    mod.shouldShowTailwindIndicator ?? mod.default?.shouldShowTailwindIndicator;

  if (!helper) {
    assert.fail('Expected shouldShowTailwindIndicator to be exported');
  }

  return helper;
}

test('shouldShowTailwindIndicator hides by default in development without explicit flag', async () => {
  const shouldShowTailwindIndicator = await loadShouldShowTailwindIndicator();

  assert.equal(
    shouldShowTailwindIndicator({
      NODE_ENV: 'development',
      NEXT_PUBLIC_SHOW_TAILWIND_INDICATOR: undefined,
    }),
    false
  );
});

test('shouldShowTailwindIndicator shows when the flag is true outside production', async () => {
  const shouldShowTailwindIndicator = await loadShouldShowTailwindIndicator();

  assert.equal(
    shouldShowTailwindIndicator({
      NODE_ENV: 'development',
      NEXT_PUBLIC_SHOW_TAILWIND_INDICATOR: 'true',
    }),
    true
  );
});

test('shouldShowTailwindIndicator never shows in production', async () => {
  const shouldShowTailwindIndicator = await loadShouldShowTailwindIndicator();

  assert.equal(
    shouldShowTailwindIndicator({
      NODE_ENV: 'production',
      NEXT_PUBLIC_SHOW_TAILWIND_INDICATOR: 'true',
    }),
    false
  );
});
