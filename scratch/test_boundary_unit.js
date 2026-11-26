/**
 * Unit test for parseCampaignBoundary with edge cases
 */

function parseCampaignBoundary(dateInput, isEnd) {
  if (!dateInput) return null;

  if (dateInput instanceof Date) {
    return isNaN(dateInput.getTime()) ? null : dateInput;
  }

  if (typeof dateInput !== "string") return null;
  const str = dateInput.trim();
  if (!str) return null;

  // Normalize Postgres format 'YYYY-MM-DD HH:mm:ss...' to 'YYYY-MM-DDTHH:mm:ss...'
  const normalized = str.replace(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})/, "$1T$2");

  // 1. Date-only format: YYYY-MM-DD
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(normalized);
  if (dateOnlyMatch) {
    const year = parseInt(dateOnlyMatch[1], 10);
    const month = parseInt(dateOnlyMatch[2], 10) - 1;
    const day = parseInt(dateOnlyMatch[3], 10);

    if (isEnd) {
      const utcMs = Date.UTC(year, month, day, 23, 59, 59, 999);
      const localMs = new Date(year, month, day, 23, 59, 59, 999).getTime();
      return new Date(Math.max(utcMs, localMs));
    } else {
      const utcMs = Date.UTC(year, month, day, 0, 0, 0, 0);
      const localMs = new Date(year, month, day, 0, 0, 0, 0).getTime();
      return new Date(Math.min(utcMs, localMs));
    }
  }

  // 2. Midnight format: represents a calendar date
  // e.g. YYYY-MM-DDT00:00 or YYYY-MM-DDT00:00:00(.000)?(Z|[+-]HH:?mm)?
  const midnightMatch = /^(\d{4})-(\d{2})-(\d{2})T00:00(:00(\.000)?)?(Z|[+-]\d{2}(:?\d{2})?)?$/i.exec(normalized);
  if (midnightMatch && isEnd) {
    const year = parseInt(midnightMatch[1], 10);
    const month = parseInt(midnightMatch[2], 10) - 1;
    const day = parseInt(midnightMatch[3], 10);
    const tz = midnightMatch[6];

    if (!tz || tz.toUpperCase() === "Z" || tz === "+00:00" || tz === "+00") {
      const utcMs = Date.UTC(year, month, day, 23, 59, 59, 999);
      const localMs = new Date(year, month, day, 23, 59, 59, 999).getTime();
      return new Date(Math.max(utcMs, localMs));
    } else {
      const parsed = new Date(normalized);
      if (!isNaN(parsed.getTime())) {
        return new Date(parsed.getTime() + (24 * 60 * 60 * 1000 - 1));
      }
    }
  }

  // 3. Explicit timestamp
  const parsed = new Date(normalized);
  if (isNaN(parsed.getTime())) return null;
  return parsed;
}

// Test cases
const tests = [
  {
    name: "Yesterday date-only is expired today",
    input: "2026-11-25",
    isEnd: true,
    now: new Date("2026-11-26T00:00:01Z"),
    expectedExpired: true,
  },
  {
    name: "Today date-only is NOT expired today at 12:00",
    input: "2026-11-26",
    isEnd: true,
    now: new Date("2026-11-26T12:00:00Z"),
    expectedExpired: false,
  },
  {
    name: "Today date-only is NOT expired today at 23:59:00",
    input: "2026-11-26",
    isEnd: true,
    now: new Date("2026-11-26T23:59:00Z"),
    expectedExpired: false,
  },
  {
    name: "Tomorrow date-only is NOT expired today",
    input: "2026-11-27",
    isEnd: true,
    now: new Date("2026-11-26T12:00:00Z"),
    expectedExpired: false,
  },
  {
    name: "Yesterday ISO midnight is expired today",
    input: "2026-11-25T00:00:00.000Z",
    isEnd: true,
    now: new Date("2026-11-26T08:00:00Z"),
    expectedExpired: true,
  },
  {
    name: "Today ISO midnight is NOT expired today at 08:00",
    input: "2026-11-26T00:00:00.000Z",
    isEnd: true,
    now: new Date("2026-11-26T08:00:00Z"),
    expectedExpired: false,
  },
];

let failed = 0;
tests.forEach(t => {
  const boundary = parseCampaignBoundary(t.input, t.isEnd);
  const isExpired = boundary ? t.now.getTime() > boundary.getTime() : false;
  const pass = isExpired === t.expectedExpired;
  if (!pass) failed++;
  console.log(`[${pass ? "PASS" : "FAIL"}] ${t.name} -> isExpired: ${isExpired} (expected: ${t.expectedExpired})`);
});

if (failed === 0) {
  console.log("All boundary tests passed!");
} else {
  console.error(`${failed} tests failed!`);
  process.exit(1);
}
