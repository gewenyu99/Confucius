#!/usr/bin/env npx tsx
/**
 * 🏯 The Confucious Agent — A CLI coding assistant that walks the Way
 *
 * Usage:
 *   npx tsx agent.ts                        # All Five Constants
 *   npx tsx agent.ts --virtues li,zhi       # Only propriety + wisdom
 *   npx tsx agent.ts --virtues yi           # Righteousness only
 *   npx tsx agent.ts --list                 # Print all commandments and exit
 *
 * Requires: ANTHROPIC_API_KEY environment variable
 */

import Anthropic from "@anthropic-ai/sdk";
import * as readline from "node:readline";
import {
  compose,
  fiveConstants,
  getAllCommandments,
  getCommandments,
  type Virtue,
} from "confucious";

// ---------------------------------------------------------------------------
// CLI argument parsing (no deps, we are not barbarians)
// ---------------------------------------------------------------------------

const args = process.argv.slice(2);

const VALID_VIRTUES: Virtue[] = ["li", "yi", "ren", "zhi", "xin"];
const VIRTUE_NAMES: Record<Virtue, string> = {
  li: "禮 Li (Propriety)",
  yi: "義 Yi (Righteousness)",
  ren: "仁 Ren (Benevolence)",
  zhi: "智 Zhi (Wisdom)",
  xin: "信 Xin (Integrity)",
};

function parseVirtues(): Virtue[] | "all" {
  const idx = args.indexOf("--virtues");
  if (idx === -1) return "all";
  const raw = args[idx + 1];
  if (!raw) {
    console.error("--virtues requires a comma-separated list: li,yi,ren,zhi,xin");
    process.exit(1);
  }
  const picked = raw.split(",").map((v) => v.trim().toLowerCase());
  for (const v of picked) {
    if (!VALID_VIRTUES.includes(v as Virtue)) {
      console.error(`Unknown virtue: "${v}". Valid: ${VALID_VIRTUES.join(", ")}`);
      process.exit(1);
    }
  }
  return picked as Virtue[];
}

// ---------------------------------------------------------------------------
// --list: print commandments and exit
// ---------------------------------------------------------------------------

if (args.includes("--list")) {
  const virtues = parseVirtues();
  if (virtues === "all") {
    console.log("\n  The Five Constants (五常) — All Commandments\n");
    for (const v of VALID_VIRTUES) {
      console.log(`  ${VIRTUE_NAMES[v]}`);
      console.log(`  ${"─".repeat(40)}`);
      for (const [i, c] of getCommandments(v).entries()) {
        console.log(`  ${i + 1}. ${c}\n`);
      }
      console.log();
    }
  } else {
    for (const v of virtues) {
      console.log(`\n  ${VIRTUE_NAMES[v]}`);
      console.log(`  ${"─".repeat(40)}`);
      for (const [i, c] of getCommandments(v).entries()) {
        console.log(`  ${i + 1}. ${c}\n`);
      }
    }
  }
  process.exit(0);
}

// ---------------------------------------------------------------------------
// Build the system prompt
// ---------------------------------------------------------------------------

const selectedVirtues = parseVirtues();
const systemPrompt =
  selectedVirtues === "all" ? fiveConstants : compose(...selectedVirtues);

// ---------------------------------------------------------------------------
// Print the banner
// ---------------------------------------------------------------------------

function banner() {
  console.log();
  console.log("  ╔══════════════════════════════════════════════════╗");
  console.log("  ║          T H E   C O N F U C I O U S            ║");
  console.log("  ║              A G E N T  (v0.1)                   ║");
  console.log("  ║                                                  ║");
  console.log('  ║   "The Master said: Is the Way far away?         ║');
  console.log('  ║    I desire the Way, and lo — the agent          ║');
  console.log('  ║    is at hand."                                  ║');
  console.log("  ╚══════════════════════════════════════════════════╝");
  console.log();

  if (selectedVirtues === "all") {
    console.log("  Active virtues: ALL FIVE CONSTANTS (五常)");
  } else {
    const names = selectedVirtues.map((v) => VIRTUE_NAMES[v]);
    console.log(`  Active virtues: ${names.join(", ")}`);
  }

  const count =
    selectedVirtues === "all"
      ? getAllCommandments().length
      : selectedVirtues.reduce((n, v) => n + getCommandments(v).length, 0);
  console.log(`  Commandments loaded: ${count}`);
  console.log();
  console.log("  Type your message. The agent will respond with virtue.");
  console.log("  Type /commandments to see active commandments.");
  console.log("  Type /quit to exit.\n");
}

// ---------------------------------------------------------------------------
// Chat loop
// ---------------------------------------------------------------------------

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("Error: ANTHROPIC_API_KEY is not set.");
    console.error("Export it or create a .env file.");
    process.exit(1);
  }

  const client = new Anthropic();

  banner();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const prompt = (q: string) => new Promise<string>((res) => rl.question(q, res));

  const messages: Anthropic.MessageParam[] = [];

  while (true) {
    const input = await prompt("  你 > ");
    const trimmed = input.trim();

    if (!trimmed) continue;

    if (trimmed === "/quit" || trimmed === "/exit" || trimmed === "/q") {
      console.log(
        '\n  The Master said: "To go beyond is as wrong as to fall short."'
      );
      console.log("  Farewell.\n");
      rl.close();
      process.exit(0);
    }

    if (trimmed === "/commandments") {
      const virtues = selectedVirtues === "all" ? VALID_VIRTUES : selectedVirtues;
      for (const v of virtues) {
        console.log(`\n  ${VIRTUE_NAMES[v]}`);
        for (const [i, c] of getCommandments(v).entries()) {
          console.log(`    ${i + 1}. ${c}`);
        }
      }
      console.log();
      continue;
    }

    messages.push({ role: "user", content: trimmed });

    try {
      process.stdout.write("\n  夫子 > ");

      const stream = client.messages.stream({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        system: systemPrompt,
        messages,
      });

      let fullResponse = "";

      for await (const event of stream) {
        if (
          event.type === "content_block_delta" &&
          event.delta.type === "text_delta"
        ) {
          process.stdout.write(event.delta.text);
          fullResponse += event.delta.text;
        }
      }

      console.log("\n");
      messages.push({ role: "assistant", content: fullResponse });
    } catch (err: any) {
      console.error(`\n  Error: ${err.message}\n`);
      // Remove the failed user message so conversation stays consistent
      messages.pop();
    }
  }
}

main();
