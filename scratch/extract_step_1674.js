const fs = require('fs');
const readline = require('readline');

async function extractStep() {
  const fileStream = fs.createReadStream('C:/Users/shaik/.gemini/antigravity/brain/cac37e05-179c-4389-af32-90f77e3e36ac/.system_generated/logs/transcript_full.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (line.includes('"step_index":1674')) {
      const obj = JSON.parse(line);
      const content = obj.content;
      console.log("Full length:", content.length);
      // Find sections
      ['hero_slides', 'reviews', 'instagram_reels'].forEach(table => {
        const idx = content.indexOf(table);
        if (idx !== -1) {
          console.log(`\n=== SECTION FOR ${table} ===`);
          console.log(content.substring(idx - 50, idx + 1200));
        }
      });
      break;
    }
  }
}

extractStep().catch(console.error);
