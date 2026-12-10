'use client';

import { useCurrentUser } from '@/hooks/use-current-user';
import {
  buildCallbackUrl,
  generateStateId,
  savePendingFlowchartData,
} from '@/lib/flowchart-callback-handler';
import { Loader2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';

const HeroLoginDialog = dynamic(
  () =>
    import('@/components/blocks/hero/hero-login-dialog').then(
      (module) => module.HeroLoginDialog
    ),
  { ssr: false }
);

const LANGUAGES = [
  'Python',
  'JavaScript',
  'TypeScript',
  'Java',
  'C',
  'C++',
  'C#',
  'Go',
  'PHP',
  'Pseudocode',
] as const;

const MAX_CODE_LENGTH = 6000;

const SAMPLE_CODE = `def grade(score):
    if score >= 90:
        return "A"
    elif score >= 75:
        return "B"
    else:
        return "C"

scores = [92, 81, 64]
for s in scores:
    print(s, grade(s))`;

/** Turns pasted code into the text prompt the canvas agent already accepts. */
export function buildCodePrompt(language: string, code: string): string {
  return [
    `Convert this ${language} code into a flowchart of its control flow.`,
    'Use standard symbols: a start and an end terminal, process boxes for statements, decision diamonds for if/else and loop conditions with Yes/No labels, and input/output shapes for reading input or printing.',
    'Show loops as arrows back to their condition. Keep the variable and function names from the code.',
    '',
    code,
  ].join('\n');
}

export function CodeToFlowchartInput() {
  const router = useRouter();
  const currentUser = useCurrentUser();
  const [language, setLanguage] = useState<string>('Python');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loginCallbackUrl, setLoginCallbackUrl] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = code.trim();
    if (trimmed.length < 10) {
      setError('Paste a few lines of code first.');
      return;
    }
    setError(null);
    setIsLoading(true);
    const prompt = buildCodePrompt(language, trimmed);
    try {
      if (currentUser) {
        const response = await fetch('/api/flowcharts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({}),
        });
        if (!response.ok) throw new Error('Failed to create flowchart');
        const data = await response.json();
        localStorage.setItem('flowchart_auto_input', prompt);
        localStorage.setItem('flowchart_auto_generate', 'true');
        localStorage.setItem('flowchart_auto_mode', 'text_to_flowchart');
        router.push(`/canvas/${data.id}`);
        return;
      }
      const stateId = generateStateId();
      await savePendingFlowchartData(
        stateId,
        prompt,
        'text_to_flowchart',
        null,
        null
      );
      setLoginCallbackUrl(buildCallbackUrl(stateId));
      setIsLoading(false);
    } catch {
      setError('Something went wrong. Please try again.');
      setIsLoading(false);
    }
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border bg-background p-4 shadow-sm sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="text-sm font-medium" htmlFor="code-language">
            Language
          </label>
          <select
            id="code-language"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="h-9 rounded-lg border bg-background px-3 text-sm"
          >
            {LANGUAGES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <label className="sr-only" htmlFor="code-input">
          Your code
        </label>
        <textarea
          id="code-input"
          value={code}
          onChange={(event) =>
            setCode(event.target.value.slice(0, MAX_CODE_LENGTH))
          }
          placeholder="Paste a function, a loop or a whole script…"
          spellCheck={false}
          className="mt-3 h-64 w-full resize-y rounded-xl border bg-muted/40 p-4 font-mono text-sm leading-6 outline-none focus:border-foreground/40"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setLanguage('Python');
              setCode(SAMPLE_CODE);
              setError(null);
            }}
            className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Try a sample
          </button>
          <span className="text-xs text-muted-foreground">
            {code.length.toLocaleString()} / {MAX_CODE_LENGTH.toLocaleString()}
          </span>
        </div>
        {error ? (
          <p className="mt-3 text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={isLoading}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-foreground px-5 py-3 text-sm font-medium text-background disabled:opacity-60"
        >
          {isLoading ? <Loader2 className="size-4 animate-spin" /> : null}
          Convert to flowchart
        </button>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Free to start · 20 credits on sign-up · Edit the result on a draw.io
          canvas
        </p>
      </form>
      {loginCallbackUrl ? (
        <HeroLoginDialog
          callbackUrl={loginCallbackUrl}
          open={Boolean(loginCallbackUrl)}
          onOpenChange={(open) => {
            if (!open) setLoginCallbackUrl(null);
          }}
        />
      ) : null}
    </>
  );
}
