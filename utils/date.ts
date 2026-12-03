const DATE_LOCALE = 'es-419';

export function formatFirestoreDate(value: unknown): string {
  if (!value) return '';
  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    try {
      return (value as { toDate: () => Date }).toDate().toLocaleString(DATE_LOCALE);
    } catch {
      return '';
    }
  }
  return '';
}
