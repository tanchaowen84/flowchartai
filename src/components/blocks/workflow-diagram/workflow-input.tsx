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

const MAX_WORKFLOW_LENGTH = 4000;

const SAMPLES = [
  {
    label: 'Expense approval',
    text: 'An employee submits an expense report. The manager reviews it. If the amount is over $500, finance must also approve. If anyone rejects it, the employee gets a note and can resubmit. Once approved, finance pays it in the next payroll run and the employee is notified.',
  },
  {
    label: 'Customer onboarding',
    text: 'A customer signs the contract. Sales hands the account to customer success. CS schedules a kickoff call and sends a setup checklist. If the customer has not finished setup after 7 days, CS sends a reminder. When setup is done, CS runs a training session and marks the account as live.',
  },
  {
    label: 'Support ticket',
    text: 'A customer opens a support ticket. The bot checks the help center for an answer. If the answer solves it, the ticket closes. If not, an agent picks it up. If it is a bug, the agent files it with engineering and waits for a fix, then replies to the customer. Otherwise the agent answers directly and closes the ticket.',
  },
] as const;

/** Turns a plain-English workflow into the text prompt the canvas agent already accepts. */
export function buildWorkflowPrompt(description: string): string {
  return [
    'Turn this workflow into a clear workflow diagram (flowchart).',
    'Use a start and an end terminal, one process box per task, decision diamonds with Yes/No labels for approvals and checks, and arrows back for loops such as resubmit or retry.',
    'Name who does each step in its label when the description says so (for example "Manager: review report").',
    '',
    description,
  ].join('\n');
}

export function WorkflowDiagramInput() {
  const router = useRouter();
  const currentUser = useCurrentUser();
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loginCallbackUrl, setLoginCallbackUrl] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = description.trim();
    if (trimmed.length < 20) {
      setError('Describe your workflow in a sentence or two first.');
      return;
    }
    setError(null);
    setIsLoading(true);
    const prompt = buildWorkflowPrompt(trimmed);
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
        <label className="text-sm font-medium" htmlFor="workflow-input">
          Describe your workflow
        </label>
        <textarea
          id="workflow-input"
          value={description}
          onChange={(event) =>
            setDescription(event.target.value.slice(0, MAX_WORKFLOW_LENGTH))
          }
          placeholder="Who does what, in which order, and what happens when something is approved, rejected or late…"
          className="mt-3 h-56 w-full resize-y rounded-xl border bg-muted/40 p-4 text-sm leading-6 outline-none focus:border-foreground/40"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">Try:</span>
            {SAMPLES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setDescription(sample.text);
                  setError(null);
                }}
                className="rounded-full border px-3 py-1 text-xs text-muted-foreground hover:border-foreground/40 hover:text-foreground"
              >
                {sample.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            {description.length.toLocaleString()} /{' '}
            {MAX_WORKFLOW_LENGTH.toLocaleString()}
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
          Generate workflow diagram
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
