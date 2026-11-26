/**
 * Test boundary parsing
 */

function parseBoundary(dateInput, isEnd) {
  if (!dateInput) return null;

  if (dateInput instanceof Date) {
    if (isNaN(dateInput.getTime())) return null;
    return dateInput;
  }

  if (typeof dateInput !== 'string') return null;
  const str = dateInput.trim();
  if (!str) return null;

  // Check for date-only format: YYYY-MM-DD
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  if (dateOnlyMatch) {
    const year = parseInt(dateOnlyMatch[1], 10);
    const month = parseInt(dateOnlyMatch[2], 10) - 1; // 0-indexed
    const day = parseInt(dateOnlyMatch[3], 10);

    if (isEnd) {
      // End date: through the entire selected end date until 23:59:59.999
      // We create a Date for end of that day in UTC or local:
      // Note: If input has no timezone, let's see how UTC vs local behaves.
      return new Date(Date.UTC(year, month, day, 23, 59, 59, 999));
    } else {
      // Start date: 00:00:00.000 UTC
      return new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
    }
  }

  // Check if string ends in T00:00:00 or T00:00 (calendar date represented as midnight timestamp)
  // e.g., 2026-11-25T00:00:00.000Z or 2026-11-25T00:00:00Z or 2026-11-25T00:00
  const isoMidnightMatch = /^(\d{4})-(\d{2})-(\d{2})T00:00(:00(\.000)?)?(Z|[+-]\d{2}:?\d{2})?$/i.exec(str);
  if (isoMidnightMatch && isEnd) {
    // This represents a calendar date chosen as the end date!
    // It must remain valid through the entire selected end date until 23:59:59.999 of that date.
    const year = parseInt(isoMidnightMatch[1], 10);
    const month = parseInt(isoMidnightMatch[2], 10) - 1;
    const day = parseInt(isoMidnightMatch[3], 10);
    const tz = isoMidnightMatch[6];

    if (!tz || tz.toUpperCase() === 'Z') {
      return new Date(Date.UTC(year, month, day, 23, 59, 59, 999));
    } else {
      // It had an explicit offset, e.g. +03:00. End of that day in that timezone.
      // Easiest is to parse the original, then add 23h 59m 59s 999ms!
      const original = new Date(str);
      if (!isNaN(original.getTime())) {
        return new Date(original.getTime() + (24 * 60 * 60 * 1000 - 1));
      }
    }
  }

  const parsed = new Date(str);
  if (isNaN(parsed.getTime())) return null;

  return parsed;
}

console.log("Date only end:", parseBoundary("2026-11-25", true)?.toISOString());
console.log("ISO midnight end:", parseBoundary("2026-11-25T00:00:00.000Z", true)?.toISOString());
console.log("ISO with time end:", parseBoundary("2026-11-25T14:30:00.000Z", true)?.toISOString());
console.log("ISO local midnight end:", parseBoundary("2026-11-25T00:00", true)?.toISOString());
