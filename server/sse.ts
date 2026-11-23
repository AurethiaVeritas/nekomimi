// EventSource removes one optional space after the colon, but preserves spaces
// at the end of a field. Named events must match browser listeners exactly.
export function formatSseEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}
