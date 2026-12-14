import type { CallClaude } from "./claude";
import {
  REWRITER_SYSTEM_PROMPT,
  SELECTOR_SYSTEM_PROMPT,
} from "./pipeline/prompts";

const FAKE_PICKS = 3;

type PromptItem = { id: string; bullets: { id: string; text: string }[] };

// The prompt builders embed the items as JSON inside <experiences>.
function experiencesFrom(prompt: string): PromptItem[] {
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
  if (system === REWRITER_SYSTEM_PROMPT) {
    // Unchanged bullets always pass the no-invention check.
    return JSON.stringify({
      items: experiencesFrom(prompt).map((item) => ({
        id: item.id,
        bullets: item.bullets.map((bullet) => ({
          id: bullet.id,
          rewritten: bullet.text,
        })),
      })),
    });
  }
  throw new Error("Unexpected prompt for the fake Claude");
};

// E2E runs set TAILORFIT_FAKE_CLAUDE=1. Vercel sets VERCEL on every build
// and deployment, so a deployed app always uses the real Claude.
export function shouldUseFakeClaude(
  env: Record<string, string | undefined>,
): boolean {
  return env.TAILORFIT_FAKE_CLAUDE === "1" && !env.VERCEL;
}
