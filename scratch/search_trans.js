const fs = require('fs');
const readline = require('readline');

async function searchTranscript() {
  const fileStream = fs.createReadStream('C:/Users/shaik/.gemini/antigravity/brain/cac37e05-179c-4389-af32-90f77e3e36ac/.system_generated/logs/transcript.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (line.includes('hero_slides') && (line.includes('policy') || line.includes('RLS') || line.includes('displsyorder'))) {
      const parsed = JSON.parse(line);
      const text = JSON.stringify(parsed);
      console.log("MATCH:", text.substring(0, 300));
    }
  }
}

searchTranscript().catch(console.error);
