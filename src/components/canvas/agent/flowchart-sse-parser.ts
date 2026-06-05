export interface FlowchartSseParseResult {
  events: any[];
  done: boolean;
  errors: Error[];
}

interface FlowchartSseParser {
  push: (chunk: string) => FlowchartSseParseResult;
  flush: () => FlowchartSseParseResult;
}

function createEmptyResult(): FlowchartSseParseResult {
  return {
    events: [],
    done: false,
    errors: [],
  };
}

function parseSseFrame(frame: string, result: FlowchartSseParseResult): void {
  const data = frame
    .split('\n')
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).trimStart())
    .join('\n')
    .trim();

  if (!data) {
    return;
  }

  if (data === '[DONE]') {
    result.done = true;
    return;
  }

  try {
    result.events.push(JSON.parse(data));
  } catch (error) {
    result.errors.push(
      error instanceof Error ? error : new Error('Failed to parse SSE frame')
    );
  }
}

export function createFlowchartSseParser(): FlowchartSseParser {
  let buffer = '';

  const drain = (flush: boolean): FlowchartSseParseResult => {
    const result = createEmptyResult();

    while (true) {
      const frameBoundary = buffer.indexOf('\n\n');

      if (frameBoundary === -1) {
        break;
      }

      const frame = buffer.slice(0, frameBoundary);
      buffer = buffer.slice(frameBoundary + 2);
      parseSseFrame(frame, result);
    }

    if (flush && buffer.trim()) {
      parseSseFrame(buffer, result);
      buffer = '';
    }

    return result;
  };

  return {
    push(chunk: string) {
      buffer = `${buffer}${chunk}`.replace(/\r\n/g, '\n');
      return drain(false);
    },
    flush() {
      return drain(true);
    },
  };
}
