import type { CallClaude } from "./claude";
import { SELECTOR_SYSTEM_PROMPT } from "./pipeline/prompts";

const FAKE_PICKS = 3;

// The prompt builders embed the items as JSON inside <experiences>.
function experiencesFrom(prompt: string): { id: string }[] {
  const match = prompt.match(/<experiences>\n([\s\S]*?)\n<\/experiences>/);
  return match ? JSON.parse(match[1]) : [];
}

// A stand-in for Claude in E2E tests: builds valid responses from the
// prompt alone, so tests need no API key and cost nothing.
export const fakeCallClaude: CallClaude = async (system, prompt) => {
  if (system === SELECTOR_SYSTEM_PROMPT) {
    const items = experiencesFrom(prompt).slice(0, FAKE_PICKS);
    return JSON.stringify({
      selected: items.map((item) => ({
        id: item.id,
        reason: "Fixed test response: not chosen by Claude",
      })),
    });
  }
  throw new Error("Unexpected prompt for the fake Claude");
};
