const fs = require('fs');
const readline = require('readline');

async function extractHeroTable() {
  const fileStream = fs.createReadStream('C:/Users/shaik/.gemini/antigravity/brain/cac37e05-179c-4389-af32-90f77e3e36ac/.system_generated/logs/transcript_full.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (line.includes('"step_index":1674')) {
      const obj = JSON.parse(line);
      const content = obj.content;
      const idx = content.indexOf('hero_slides`\n');
      if (idx !== -1) {
        console.log(content.substring(idx - 20, idx + 800));
      }
      break;
    }
  }
}

extractHeroTable().catch(console.error);
