import { CodeToFlowchartInput } from '@/components/blocks/code-to-flowchart/code-input';
import { JsonLd } from '@/components/seo/json-ld';
import { constructMetadata } from '@/lib/metadata';
import Link from 'next/link';

const PAGE_URL = 'https://flowchartai.org/code-to-flowchart';

export const metadata = constructMetadata({
  title:
    'Code to Flowchart Converter: Turn Code into a Flowchart | FlowchartAI',
  description:
    'Paste Python, JavaScript, Java, C or pseudocode and get an editable flowchart of its logic: decisions, loops and outputs on a draw.io canvas. Free to start.',
  canonicalUrl: PAGE_URL,
});

const steps = [
  [
    'Paste your code',
    'A function, a loop or a short script. Pick the language so branches and loops are read the right way.',
  ],
  [
    'Get the flowchart',
    'FlowchartAI reads the control flow and draws it with standard symbols, keeping your variable and function names.',
  ],
  [
    'Edit and export',
    'Move shapes, rename steps, or type a change such as “add an error branch after the API call”. Export PNG, SVG or draw.io.',
  ],
];

const symbols = [
  ['def / function start, program end', 'Terminal (oval)', 'Start and End'],
  ['Assignment, call, return', 'Process (rectangle)', 'total = total + x'],
  ['if / elif / else, switch', 'Decision (diamond)', 'score >= 90?'],
  ['for / while condition', 'Decision + arrow back', 'i < len(items)?'],
  ['input(), print(), read / write', 'Input / output', 'print(s, grade)'],
  ['Call to another function', 'Predefined process', 'grade(score)'],
];

const faqs = [
  [
    'Which programming languages can I convert?',
    'Python, JavaScript, TypeScript, Java, C, C++, C#, Go and PHP work well, and so does pseudocode. The converter reads control flow (conditions, loops, calls, returns), so most languages with familiar if/else and loop syntax give a usable flowchart.',
  ],
  [
    'How long can the code be?',
    'Up to 6,000 characters in one go. For a large file, convert one function at a time; a flowchart with more than about 30 steps is hard to read anyway.',
  ],
  [
    'Is the flowchart editable?',
    'Yes. The result opens on a draw.io canvas in your browser. Drag shapes, change labels, or describe a change in plain English and let the AI update the same diagram.',
  ],
  [
    'Is it free?',
    'New accounts get 20 free credits, enough for your first flowcharts. After that, plans start at $9 a month, or you can buy a one-time credit pack.',
  ],
  [
    'Does it run my code?',
    'No. The code is only read to draw its logic. It is not executed, and nothing is installed on your computer.',
  ],
  [
    'Can I use it for homework or documentation?',
    'Yes. Students use it to check that a flowchart matches their program, and developers use it to explain a function in a pull request or a design doc. Always check the diagram against the code before you hand it in.',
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

export default function CodeToFlowchartPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 sm:px-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight sm:[&_h2]:text-3xl [&_p]:leading-7">
      <JsonLd id="code-to-flowchart-faq" data={faqSchema} />
      <section className="grid gap-10 pt-12 pb-14 lg:grid-cols-2 lg:items-start lg:py-20">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-[.2em] text-muted-foreground">
            Code to flowchart converter
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
            Turn code into a flowchart you can edit
          </h1>
          <p className="mt-5 text-lg text-muted-foreground">
            Paste a function or script and FlowchartAI draws its logic: every
            if/else as a decision, every loop as an arrow back to its condition,
            every print as an output. Fix any step by hand or in plain English.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
            <li>✓ Python, JavaScript, Java, C, C++, Go, PHP and pseudocode</li>
            <li>✓ Standard flowchart symbols, ready for class or docs</li>
            <li>✓ Export PNG, SVG or an editable draw.io file</li>
          </ul>
        </div>
        <div className="min-w-0">
          <CodeToFlowchartInput />
        </div>
      </section>

      <section className="border-t py-14">
        <h2>How to convert code to a flowchart</h2>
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
        <h2>How code maps to flowchart symbols</h2>
        <p className="mt-4 max-w-3xl text-muted-foreground">
          The converter follows the usual flowchart conventions, so the diagram
          reads the same way your teacher or reviewer expects. See the full{' '}
          <Link
            className="underline underline-offset-4"
            href="/blog/flowchart-symbols-guide"
          >
            flowchart symbols guide
          </Link>{' '}
          for every shape.
        </p>
        <div className="mt-8 overflow-x-auto rounded-2xl border">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="p-4 font-medium">In your code</th>
                <th className="p-4 font-medium">Flowchart symbol</th>
                <th className="p-4 font-medium">Example label</th>
              </tr>
            </thead>
            <tbody>
              {symbols.map(([code, symbol, example]) => (
                <tr key={code} className="border-t">
                  <td className="p-4 font-mono text-xs sm:text-sm">{code}</td>
                  <td className="p-4">{symbol}</td>
                  <td className="p-4 text-muted-foreground">{example}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="border-t py-14">
        <h2>Example: a Python grading function</h2>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <pre className="min-w-0 overflow-x-auto rounded-2xl border bg-muted/40 p-5 font-mono text-sm leading-6">
            {`def grade(score):
    if score >= 90:
        return "A"
    elif score >= 75:
        return "B"
    else:
        return "C"`}
          </pre>
          <div className="min-w-0 rounded-2xl border p-6">
            <p className="font-medium">The flowchart reads:</p>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
              <li>Start → input score</li>
              <li>Decision: score ≥ 90? Yes → return “A” → End</li>
              <li>No → decision: score ≥ 75? Yes → return “B” → End</li>
              <li>No → return “C” → End</li>
            </ol>
            <p className="mt-4 text-sm text-muted-foreground">
              An elif chain becomes a column of decisions, each with its own Yes
              branch. Loops work the same way; see{' '}
              <Link
                className="underline underline-offset-4"
                href="/blog/do-while-loop-flowchart"
              >
                how a do-while loop is drawn
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="border-t py-14">
        <h2>Code or a written algorithm, both work</h2>
        <p className="mt-4 max-w-3xl text-muted-foreground">
          No code yet? Describe the steps in plain words on the{' '}
          <Link className="underline underline-offset-4" href="/">
            AI flowchart maker
          </Link>
          , or read{' '}
          <Link
            className="underline underline-offset-4"
            href="/blog/algorithm-and-flowchart"
          >
            algorithm and flowchart
          </Link>{' '}
          to go from an algorithm to a diagram. Have a photo of a hand-drawn
          chart? Use{' '}
          <Link
            className="underline underline-offset-4"
            href="/blog/image-to-flowchart-guide"
          >
            image to flowchart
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
