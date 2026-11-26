/**
 * Test start date boundary scenarios
 */

function testStartScenarios() {
  function parseCampaignBoundary(input, isEnd) {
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
        const utcEnd = new Date(Date.UTC(year, month, day, 23, 59, 59, 999));
        const localEnd = new Date(year, month, day, 23, 59, 59, 999);
        return utcEnd.getTime() > localEnd.getTime() ? utcEnd : localEnd;
      } else {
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

  const now = new Date("2026-11-26T07:30:00Z");

  const startCases = [
    { input: "2026-11-25", desc: "Start yesterday" },
    { input: "2026-11-26", desc: "Start today (date-only)" },
    { input: "2026-11-26T00:00:00.000Z", desc: "Start today (midnight ISO)" },
    { input: "2026-11-26T18:00:00.000Z", desc: "Start later today (18:00 UTC)" },
    { input: "2026-11-27", desc: "Start tomorrow (date-only)" },
    { input: "2026-11-27T00:00:00.000Z", desc: "Start tomorrow (midnight ISO)" },
  ];

  console.log("Testing START scenarios with simulated now = 2026-11-26T07:30:00Z:");
  startCases.forEach(tc => {
    const startBoundary = parseCampaignBoundary(tc.input, false);
    const hasStarted = startBoundary ? now.getTime() >= startBoundary.getTime() : true;
    console.log(`[${tc.desc}] Input: "${tc.input}"`);
    console.log(`   Start Boundary: ${startBoundary?.toISOString()} (${startBoundary?.getTime()})`);
    console.log(`   hasStarted (now >= startBoundary): ${hasStarted}`);
  });
}

testStartScenarios();
