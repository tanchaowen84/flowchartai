import { afterEach, expect, it, vi } from 'vitest';
import { prepareDrawioCommand } from '../drawio/command';
import { complexRefundFixture } from '../drawio/complex-refund.fixture';
import { EMPTY_DRAWIO_XML, drawioCommandSchema } from '../drawio/contracts';
import * as layout from '../drawio/layout-new-diagram';
import { readNativeCells } from '../drawio/native-document';
import { buildNativeCommand, createDrawioAgent } from './drawio-agent';
import { createNativeModel } from './native-model';
import { createMastraStreamMapper } from './stream-protocol';

afterEach(() => vi.restoreAllMocks());

it('accepts multiple entries, a cycle and an independent note in a new diagram', async () => {
  const document = { ...complexRefundFixture(), xml: EMPTY_DRAWIO_XML };
  const command = await buildNativeCommand(document, {
    action: 'create',
    diagramType: 'flowchart',
    description: 'Two entry paths with a retry loop and a note',
    graph: {
      nodes: [
        { id: 'a', label: '线上申请', shape: 'terminator' },
        { id: 'b', label: '线下申请', shape: 'terminator' },
        { id: 'check', label: '校验', shape: 'decision' },
        { id: 'note', label: '适用所有申请渠道', shape: 'text' },
      ],
      edges: [
        { id: 'e1', source: 'a', target: 'check', label: '' },
        { id: 'e2', source: 'b', target: 'check', label: '' },
        { id: 'e3', source: 'check', target: 'a', label: '补充资料' },
      ],
    },
  });
  const cells = readNativeCells(prepareDrawioCommand(document, command));
  expect(cells.find((cell) => cell.id === 'note')?.value).toBe(
    '适用所有申请渠道'
  );
  expect(cells.filter((cell) => cell.source)).toHaveLength(3);
});

it('commits a complex cross-group patch without judging its placement', async () => {
  const document = complexRefundFixture();
  const before = readNativeCells(document);
  const command = await buildNativeCommand(document, {
    action: 'patch',
    diagramType: 'flowchart',
    description: 'Add an annotation and change both approval labels',
    patch: {
      baseRevision: document.revision,
      operations: [
        {
          type: 'addCell',
          xml: '<mxCell id="note" value="处理说明" vertex="1" parent="finance"><mxGeometry x="20" y="0" width="200" height="56" as="geometry"/></mxCell>',
        },
        {
          type: 'updateCell',
          id: 'supervisor',
          changes: { value: '主管复核' },
        },
        { type: 'updateCell', id: 'calculate', changes: { value: '财务复核' } },
      ],
    },
  });
  const cells = readNativeCells(prepareDrawioCommand(document, command));
  expect(cells.find((cell) => cell.id === 'note')?.geometry.y).toBe('0');
  expect(cells.find((cell) => cell.id === 'supervisor')?.value).toBe(
    '主管复核'
  );
  expect(cells.find((cell) => cell.id === 'calculate')).toEqual({
    ...before.find((cell) => cell.id === 'calculate'),
    value: '财务复核',
  });
  expect(
    cells.filter(
      (cell) => !['note', 'supervisor', 'calculate'].includes(cell.id)
    )
  ).toEqual(
    before.filter((cell) => !['supervisor', 'calculate'].includes(cell.id))
  );
});

it('uses a valid rebuild even if automatic layout fails', async () => {
  vi.spyOn(layout, 'layoutNewDiagram').mockRejectedValueOnce(
    new Error('ELK failed')
  );
  const document = complexRefundFixture();
  const command = await buildNativeCommand(document, {
    action: 'replace',
    diagramType: 'architecture',
    description: '换成架构图',
    graph: {
      nodes: [
        { id: 'app', label: '应用', shape: 'process', x: 100, y: 100 },
        { id: 'db', label: '数据库', shape: 'database', x: 100, y: 300 },
      ],
      edges: [{ id: 'e', source: 'app', target: 'db', label: '读写' }],
    },
  });
  const candidate = prepareDrawioCommand(document, command);
  expect(candidate.diagramType).toBe('architecture');
  expect(
    readNativeCells(candidate).find((cell) => cell.id === 'app')?.geometry.x
  ).toBe('100');
});

it('still rejects stale or broken patches before optional layout', async () => {
  const document = complexRefundFixture();
  const base = {
    action: 'patch' as const,
    diagramType: 'flowchart',
    description: 'Edit',
  };
  await expect(
    buildNativeCommand(document, {
      ...base,
      patch: {
        baseRevision: 3,
        operations: [{ type: 'removeCell', id: 'request' }],
      },
    })
  ).rejects.toThrow(/revision/i);
  await expect(
    buildNativeCommand(document, {
      ...base,
      patch: {
        baseRevision: 4,
        operations: [{ type: 'removeCell', id: 'request' }],
      },
    })
  ).rejects.toThrow(/reference/);
});

it.each([
  { firstIsStale: false, readSkill: false },
  { firstIsStale: true, readSkill: false },
  { firstIsStale: false, readSkill: true },
])(
  'streams one canvas command after optional repair or skill lookup (%j)',
  async ({ firstIsStale, readSkill }) => {
    const document = complexRefundFixture();
    let requests = 0;
    const requestBodies: string[] = [];
    const model = createNativeModel('text_to_flowchart', {
      apiKey: 'test-only',
      fetch: async (_url, init) => {
        requests++;
        requestBodies.push(String(init?.body));
        const input = {
          action: 'patch',
          diagramType: 'flowchart',
          description: '主管复核',
          title: '退款审批流程图',
          patch: {
            baseRevision: firstIsStale && requests === 1 ? 3 : 4,
            operations: [
              {
                type: 'updateCell',
                id: 'supervisor',
                changes: { value: '主管复核' },
              },
            ],
          },
        };
        const toolName =
          readSkill && requests < 3
            ? requests === 1
              ? 'skill'
              : 'skill_read'
            : 'generate_flowchart';
        const toolInput =
          toolName === 'skill'
            ? { name: 'drawio-native' }
            : toolName === 'skill_read'
              ? { skillName: 'drawio-native', path: 'references/styles.md' }
              : input;
        const item = {
          type: 'function_call',
          id: 'fc_' + requests,
          call_id: 'call_' + requests,
          name: toolName,
          arguments: JSON.stringify(toolInput),
          status: 'completed',
        };
        const response = {
          id: 'resp_' + requests,
          object: 'response',
          created_at: 1,
          model: 'gpt-6.2-sol',
          status: 'completed',
          output: [item],
          usage: { input_tokens: 10, output_tokens: 5, total_tokens: 15 },
        };
        const event = (data: Record<string, unknown>) =>
          `event: ${data.type}\ndata: ${JSON.stringify(data)}\n\n`;
        return new Response(
          event({
            type: 'response.created',
            sequence_number: 0,
            response: { ...response, status: 'in_progress', output: [] },
          }) +
            event({
              type: 'response.output_item.added',
              sequence_number: 1,
              output_index: 0,
              item: { ...item, arguments: '', status: 'in_progress' },
            }) +
            event({
              type: 'response.function_call_arguments.delta',
              sequence_number: 2,
              output_index: 0,
              item_id: item.id,
              delta: item.arguments,
            }) +
            event({
              type: 'response.output_item.done',
              sequence_number: 3,
              output_index: 0,
              item,
            }) +
            event({
              type: 'response.completed',
              sequence_number: 4,
              response,
            }),
          { status: 200, headers: { 'Content-Type': 'text/event-stream' } }
        );
      },
    });
    const output = await createDrawioAgent(
      document,
      ['payment'],
      '主管复核'
    ).stream('改成主管复核', { model });
    const chunks = [];
    for await (const chunk of output.fullStream) chunks.push(chunk);
    const results = chunks.flatMap((chunk) =>
      chunk.type === 'tool-result' &&
      chunk.payload.toolName === 'generate_flowchart'
        ? [chunk]
        : []
    );
    expect(results).toHaveLength(1);
    expect(
      drawioCommandSchema.safeParse(results[0].payload.result).success
    ).toBe(true);
    expect(drawioCommandSchema.parse(results[0].payload.result).title).toBe(
      '退款审批流程图'
    );
    expect(chunks.at(-1)?.type).toBe('finish');
    expect(requests).toBe(readSkill ? 3 : firstIsStale ? 2 : 1);
    expect(requestBodies[0]).toContain('REFERENCE references/complex-flow.md');
    const mapper = createMastraStreamMapper({
      recoverToolErrors: true,
      nativeProgress: true,
    });
    const events = chunks.map((chunk) => mapper.map(chunk)).filter(Boolean);
    expect(events.filter((event) => event?.type === 'tool-call')).toHaveLength(
      1
    );
    expect(events.find((event) => event?.type === 'tool-call')).toMatchObject({
      args: { title: '退款审批流程图' },
    });
    expect(events.at(-1)).toEqual({ type: 'finish', toolCallsCompleted: true });
    if (readSkill) {
      expect(requestBodies[2]).toContain('Patch style changes are a map');
    }
  }
);

it.each(['patch', 'replace'] as const)(
  'protects the active page during a %s when the user switches pages',
  (operation) => {
    const fixture = complexRefundFixture();
    const document = {
      ...fixture,
      pageId: 'main',
      xml:
        '<mxfile><diagram id="main">' +
        fixture.xml +
        '</diagram><diagram id="other">' +
        EMPTY_DRAWIO_XML +
        '</diagram></mxfile>',
    };
    expect(() =>
      prepareDrawioCommand(document, {
        kind: 'drawio-command',
        commandId: 'test',
        documentId: document.documentId,
        baseRevision: 4,
        pageId: 'other',
        operation,
        diagramType: 'flowchart',
        description: 'Edit',
        xml: EMPTY_DRAWIO_XML,
        patch: {
          baseRevision: 4,
          operations: [
            {
              type: 'updateCell',
              id: 'supervisor',
              changes: { value: '主管复核' },
            },
          ],
        },
      })
    ).toThrow(/Page changed/);
  }
);

it('combines a retry shortcut and an unrelated requested label change atomically', async () => {
  const document = complexRefundFixture();
  const command = await buildNativeCommand(document, {
    action: 'patch',
    diagramType: 'flowchart',
    description: '限制重试并更新主管标签',
    retryPolicy: {
      actionId: 'refund',
      retryStepId: 'retry',
      eligibilityId: 'paid',
      manualHandlerId: 'manual',
      maxRetries: 3,
    },
    patch: {
      baseRevision: 4,
      operations: [
        {
          type: 'updateCell',
          id: 'supervisor',
          changes: { value: '主管复核' },
        },
      ],
    },
  });
  const cells = readNativeCells(prepareDrawioCommand(document, command));
  expect(cells.find((cell) => cell.id === 'bounded_refund_init')).toBeDefined();
  expect(cells.find((cell) => cell.id === 'supervisor')?.value).toBe(
    '主管复核'
  );
  expect(cells.find((cell) => cell.id === 'calculate')).toEqual(
    readNativeCells(document).find((cell) => cell.id === 'calculate')
  );
});
