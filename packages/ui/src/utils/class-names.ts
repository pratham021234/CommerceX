/**
 * Joins defined CSS class names into a single space-delimited string.
 */
export function cx(...classes: ReadonlyArray<string | false | null | undefined>): string {
  return classes.filter((item): item is string => Boolean(item && item.trim())).join(' ');
}
