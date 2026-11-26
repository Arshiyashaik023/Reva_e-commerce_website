/**
 * Comprehensive exploration of date parsing scenarios
 */

function testScenarios() {
  const testCases = [
    { input: "2026-11-25", desc: "Date only (yesterday)" },
    { input: "2026-11-26", desc: "Date only (today)" },
    { input: "2026-11-27", desc: "Date only (tomorrow)" },
    { input: "2026-11-25T00:00:00.000Z", desc: "ISO midnight UTC (yesterday)" },
    { input: "2026-11-26T00:00:00.000Z", desc: "ISO midnight UTC (today)" },
    { input: "2026-11-27T00:00:00.000Z", desc: "ISO midnight UTC (tomorrow)" },
    { input: "2026-11-25T23:59:59.999Z", desc: "ISO end-of-day UTC (yesterday)" },
    { input: "2026-11-26T23:59:59.999Z", desc: "ISO end-of-day UTC (today)" },
    { input: "2026-11-25 00:00:00+00", desc: "Postgres timestamptz (yesterday)" },
    { input: "2026-11-26 00:00:00+00", desc: "Postgres timestamptz (today)" },
    { input: "2026-11-25T14:30:00Z", desc: "Explicit time 14:30 (yesterday)" },
  ];

  console.log("Current time (now):", new Date().toISOString(), "Local:", new Date().toString());
  
  // Implementation of parseCampaignDate
  function parseCampaignDate(input, isEnd) {
    if (!input) return null;
    if (input instanceof Date) {
      return isNaN(input.getTime()) ? null : input;
    }
    if (typeof input !== "string") return null;
    const str = input.trim();
    if (!str) return null;

    // Normalise Postgres format 'YYYY-MM-DD HH:mm:ss...' to 'YYYY-MM-DDTHH:mm:ss...'
    const normalized = str.replace(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})/, "$1T$2");

    // Match Date-Only: YYYY-MM-DD
    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(normalized);
    if (dateOnlyMatch) {
      const year = parseInt(dateOnlyMatch[1], 10);
      const month = parseInt(dateOnlyMatch[2], 10) - 1;
      const day = parseInt(dateOnlyMatch[3], 10);

      if (isEnd) {
        // End of that calendar day.
        // To be safe across timezones:
        // Use the maximum of local end-of-day and UTC end-of-day,
        // or compare calendar dates directly.
        const utcEnd = new Date(Date.UTC(year, month, day, 23, 59, 59, 999));
        const localEnd = new Date(year, month, day, 23, 59, 59, 999);
        return utcEnd.getTime() > localEnd.getTime() ? utcEnd : localEnd;
      } else {
        // Start of that calendar day: minimum of local start and UTC start
        const utcStart = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
        const localStart = new Date(year, month, day, 0, 0, 0, 0);
        return utcStart.getTime() < localStart.getTime() ? utcStart : localStart;
      }
    }

    // Match Midnight timestamp (e.g. 2026-11-25T00:00:00 or with .000 or Z / +00:00)
    const midnightMatch = /^(\d{4})-(\d{2})-(\d{2})T00:00(:00(\.000)?)?(Z|[+-]\d{2}(:?\d{2})?)?$/i.exec(normalized);
    if (midnightMatch && isEnd) {
      const year = parseInt(midnightMatch[1], 10);
      const month = parseInt(midnightMatch[2], 10) - 1;
      const day = parseInt(midnightMatch[3], 10);
      const tz = midnightMatch[6];

      if (!tz || tz.toUpperCase() === "Z" || tz === "+00:00" || tz === "+00") {
        const utcEnd = new Date(Date.UTC(year, month, day, 23, 59, 59, 999));
        const localEnd = new Date(year, month, day, 23, 59, 59, 999);
        return utcEnd.getTime() > localEnd.getTime() ? utcEnd : localEnd;
      } else {
        const parsed = new Date(normalized);
        if (!isNaN(parsed.getTime())) {
          return new Date(parsed.getTime() + (24 * 60 * 60 * 1000 - 1));
        }
      }
    }

    const parsed = new Date(normalized);
    if (isNaN(parsed.getTime())) return null;
    return parsed;
  }

  const now = new Date("2026-11-26T07:30:00Z"); // Fix now to today Nov 26 07:30 UTC
  console.log("\nTesting with simulated now = 2026-11-26T07:30:00Z:");

  testCases.forEach(tc => {
    const endBoundary = parseCampaignDate(tc.input, true);
    const isExpired = endBoundary ? now.getTime() > endBoundary.getTime() : false;
    console.log(`[${tc.desc}] Input: "${tc.input}"`);
    console.log(`   End Boundary: ${endBoundary?.toISOString()} (${endBoundary?.getTime()})`);
    console.log(`   isExpired (now > endBoundary): ${isExpired}`);
  });
}

testScenarios();
