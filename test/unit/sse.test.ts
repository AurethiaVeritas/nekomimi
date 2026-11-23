import { formatSseEvent } from '../../server/sse';

describe('Scan SSE framing', () => {
  it.each(['start', 'progress', 'retry', 'scan_error', 'invalid_cover', 'done'])('dispatches the exact %s event name to EventSource', event => {
    const payload = { message: 'UTF-8 音声\nSecond line' };
    const wire = formatSseEvent(event, payload);
    // EventSource strips only the first space following a colon; trailing
    // spaces belong to the event name and would prevent listener matching.
    const fields = wire.split('\n').map(line => {
      const colon = line.indexOf(':');
      const value = line.slice(colon + 1).replace(/^ /, '');
      return [line.slice(0, colon), value];
    });
    const decoded = Object.fromEntries(fields);
    expect(decoded.event).toBe(event);
    expect(JSON.parse(decoded.data)).toEqual(payload);
    expect(wire.endsWith('\n\n')).toBe(true);
  });
});
