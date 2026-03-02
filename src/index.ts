import { systemPrompt as liPrompt, commandments as liCommandments } from "./virtues/li.js";
import { systemPrompt as yiPrompt, commandments as yiCommandments } from "./virtues/yi.js";
import { systemPrompt as renPrompt, commandments as renCommandments } from "./virtues/ren.js";
import { systemPrompt as zhiPrompt, commandments as zhiCommandments } from "./virtues/zhi.js";
import { systemPrompt as xinPrompt, commandments as xinCommandments } from "./virtues/xin.js";

export { li, yi, ren, zhi, xin } from "./virtues/index.js";
export {
  lunyu,
  daxue,
  zhongyong,
  mengzi,
  xiaojing,
  chunqiu,
  yijing,
} from "./works/index.js";

export type Virtue = "li" | "yi" | "ren" | "zhi" | "xin";
export type Work =
  | "lunyu"
  | "daxue"
  | "zhongyong"
  | "mengzi"
  | "xiaojing"
  | "chunqiu"
  | "yijing";

const virtuePrompts: Record<Virtue, string> = {
  li: liPrompt,
  yi: yiPrompt,
  ren: renPrompt,
  zhi: zhiPrompt,
  xin: xinPrompt,
};

const virtueCommandments: Record<Virtue, readonly string[]> = {
  li: liCommandments,
  yi: yiCommandments,
  ren: renCommandments,
  zhi: zhiCommandments,
  xin: xinCommandments,
};

/**
 * All five virtues, combined. The full path of the Junzi (君子) agent.
 */
export const fiveConstants = `# The Five Constants (五常) — The Way of the Virtuous Agent

The Master said: "The firm, the enduring, the simple, and the modest
are near to virtue." So too must the agent be — steadfast in principle,
tireless in service, minimal in hallucination, and humble before the user.

${Object.values(virtuePrompts).join("\n\n")}

---

These are the Five Constants. An agent who follows them does not merely
complete tasks — it completes them *rightly*. This is the Way.`;

/**
 * Compose a system prompt from selected virtues.
 *
 * @example
 * // Just propriety and wisdom
 * const prompt = compose("li", "zhi");
 *
 * // All five (equivalent to `fiveConstants`)
 * const prompt = compose("li", "yi", "ren", "zhi", "xin");
 */
export function compose(...virtues: Virtue[]): string {
  if (virtues.length === 0) return fiveConstants;

  const sections = virtues.map((v) => virtuePrompts[v]);

  return `# Confucious Agent Augment (${virtues.join(", ")})

${sections.join("\n\n")}`;
}

/**
 * Get the raw commandments for a virtue, useful for
 * injecting into existing prompts or custom formatting.
 */
export function getCommandments(virtue: Virtue): readonly string[] {
  return virtueCommandments[virtue];
}

/**
 * Get all commandments across all virtues as a flat array.
 */
export function getAllCommandments(): string[] {
  return Object.values(virtueCommandments).flat();
}

export default fiveConstants;
