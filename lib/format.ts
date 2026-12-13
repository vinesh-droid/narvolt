const dateFmt = new Intl.DateTimeFormat('en-AU', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** "2026-12-13" → "13 Dec 2026" */
export function formatDate(iso: string): string {
  return dateFmt.format(new Date(iso));
}
