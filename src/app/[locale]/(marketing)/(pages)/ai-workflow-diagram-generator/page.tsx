import { WorkflowDiagramInput } from '@/components/blocks/workflow-diagram/workflow-input';
import { JsonLd } from '@/components/seo/json-ld';
import { constructMetadata } from '@/lib/metadata';
import Link from 'next/link';

const PAGE_URL = 'https://flowchartai.org/ai-workflow-diagram-generator';

export const metadata = constructMetadata({
  title: 'AI Workflow Diagram Generator: Text to Workflow Chart | FlowchartAI',
  description:
    'Describe a process in plain English and get an editable workflow diagram: tasks, approvals, loops and hand-offs on a draw.io canvas. Export PNG, SVG or draw.io.',
  canonicalUrl: PAGE_URL,
});

const steps = [
  [
    'Describe the workflow',
    'Write it the way you would explain it to a new teammate: who starts it, what happens next, what gets approved or rejected, and when it ends.',
  ],
  [
    'Get the diagram',
    'The AI turns each task into a box, each approval or check into a Yes/No decision, and each resubmit or retry into an arrow back.',
  ],
  [
    'Edit and export',
    'Drag shapes, rename steps, or type a change such as “add a legal review before signing”. Export PNG, SVG or a draw.io file.',
  ],
];

const mapping = [
  ['“The request starts / is closed”', 'Terminal (oval)', 'Start, End'],
  ['A task someone does', 'Process (rectangle)', 'Manager: review report'],
  ['Approve or reject, a check', 'Decision (diamond)', 'Amount > $500?'],
  [
    '“Resubmit”, “retry”, “try again”',
    'Arrow back to an earlier step',
    'Edit and resubmit',
  ],
  [
    'A form, an email, a file',
    'Input / output or document',
    'Send rejection note',
  ],
  ['A step handled by another team', 'Predefined process', 'Finance payout'],
];

const faqs = [
  [
    'What is an AI workflow diagram generator?',
    'It is a tool that reads a plain-English description of a process and draws it as a workflow diagram: tasks, decisions, loops and hand-offs in order. FlowchartAI draws it with standard flowchart symbols on a draw.io canvas, so you can keep editing it.',
  ],
  [
    'Is a workflow diagram the same as a flowchart?',
    'Mostly. A workflow diagram is a flowchart of how work moves between people or systems, so it usually names who does each step and shows approvals and hand-offs. The symbols are the same ones a flowchart uses.',
  ],
  [
    'Can I edit the diagram after it is generated?',
    'Yes. Move shapes and change labels by hand, or describe the change in plain English, for example “move the finance check before the manager review”, and the AI updates the same diagram.',
  ],
  [
    'Is it free?',
    'You need a free account to generate. New accounts get 20 free credits, enough for your first diagrams. After that, plans start at $9 a month, or you can buy a one-time credit pack.',
  ],
  [
    'Can I turn a photo or screenshot of a workflow into an editable diagram?',
    'Yes. Upload the image on the FlowchartAI homepage and it is redrawn as an editable flowchart. This page is for starting from a written description.',
  ],
  [
    'Does it automate the workflow?',
    'No. It draws the diagram so people can read, discuss and improve the process. It does not run tasks or connect to apps like Zapier or n8n.',
  ],
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(([question, answer]) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
};

export default function AiWorkflowDiagramGeneratorPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 sm:px-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight sm:[&_h2]:text-3xl [&_p]:leading-7">
      <JsonLd id="ai-workflow-diagram-generator-faq" data={faqSchema} />
      <section className="grid gap-10 pt-12 pb-14 lg:grid-cols-2 lg:items-start lg:py-20">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[.2em] text-muted-foreground">
            Text to workflow diagram
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            AI workflow diagram generator you can edit
          </h1>
          <p className="mt-5 text-lg text-muted-foreground">
            Write your process in plain English and FlowchartAI draws it as a
            workflow diagram: every task as a step, every approval as a
            decision, every “send it back” as a loop. Change anything by hand or
            by typing what you want.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
            <li>✓ Approvals, hand-offs, reminders and retries</li>
            <li>✓ Standard flowchart symbols on a draw.io canvas</li>
            <li>✓ Export PNG, SVG or an editable draw.io file</li>
          </ul>
        </div>
        <div className="min-w-0">
          <WorkflowDiagramInput />
        </div>
      </section>

      <section className="border-t py-14">
        <h2>How to make a workflow diagram with AI</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {steps.map(([title, text], index) => (
            <li key={title} className="rounded-2xl border p-6">
              <span className="text-sm text-muted-foreground">
                Step {index + 1}
              </span>
              <h3 className="mt-2 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t py-14">
        <h2>How your words become workflow symbols</h2>
        <p className="mt-4 max-w-3xl text-muted-foreground">
          The generator uses the usual flowchart shapes, so anyone on the team
          can read the result. The{' '}
          <Link
            className="underline underline-offset-4"
            href="/blog/flowchart-symbols-guide"
          >
            flowchart symbols guide
          </Link>{' '}
          explains every shape.
        </p>
        <div className="mt-8 overflow-x-auto rounded-2xl border">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="p-4 font-medium">In your description</th>
                <th className="p-4 font-medium">Workflow symbol</th>
                <th className="p-4 font-medium">Example label</th>
              </tr>
            </thead>
            <tbody>
              {mapping.map(([words, symbol, example]) => (
                <tr key={words} className="border-t">
                  <td className="p-4">{words}</td>
                  <td className="p-4">{symbol}</td>
                  <td className="p-4 text-muted-foreground">{example}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="border-t py-14">
        <h2>Example: an expense approval workflow</h2>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <blockquote className="min-w-0 rounded-2xl border bg-muted/40 p-5 text-sm leading-6">
            An employee submits an expense report. The manager reviews it. If
            the amount is over $500, finance must also approve. If anyone
            rejects it, the employee gets a note and can resubmit. Once
            approved, finance pays it in the next payroll run and the employee
            is notified.
          </blockquote>
          <div className="min-w-0 rounded-2xl border p-6">
            <p className="font-medium">The workflow diagram reads:</p>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
              <li>Start → Employee: submit expense report</li>
              <li>
                Decision: manager approves? No → send note → back to submit
              </li>
              <li>Yes → decision: amount &gt; $500?</li>
              <li>Yes → decision: finance approves? No → send note → back</li>
              <li>
                Approved → Finance: pay in next payroll → notify employee → End
              </li>
            </ol>
            <p className="mt-4 text-sm text-muted-foreground">
              Each “if” in your text becomes a diamond with Yes and No arrows,
              and “can resubmit” becomes the loop back to the first step.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t py-14">
        <h2>Start from text, an image or code</h2>
        <p className="mt-4 max-w-3xl text-muted-foreground">
          Have a whiteboard photo or an old diagram? Upload it on the{' '}
          <Link className="underline underline-offset-4" href="/">
            AI flowchart maker
          </Link>{' '}
          to redraw it as an editable chart, or read the{' '}
          <Link
            className="underline underline-offset-4"
            href="/blog/image-to-flowchart-guide"
          >
            image to flowchart guide
          </Link>
          . Documenting a program instead of a business process? Paste it into
          the{' '}
          <Link
            className="underline underline-offset-4"
            href="/code-to-flowchart"
          >
            code to flowchart converter
          </Link>
          .
        </p>
      </section>

      <section className="border-t py-14">
        <h2>Frequently asked questions</h2>
        <div className="mt-8 divide-y rounded-2xl border">
          {faqs.map(([question, answer]) => (
            <details key={question} className="group p-5">
              <summary className="cursor-pointer list-none font-medium">
                {question}
              </summary>
              <p className="mt-3 text-sm text-muted-foreground">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
