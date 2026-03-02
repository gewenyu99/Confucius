import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  compose,
  fiveConstants,
  getCommandments,
  getAllCommandments,
  li,
  yi,
  ren,
  zhi,
  xin,
  type Virtue,
} from "confucious";

const ALL_VIRTUES: Virtue[] = ["li", "yi", "ren", "zhi", "xin"];
const virtueModules = { li, yi, ren, zhi, xin };

// -----------------------------------------------------------------------
// The Five Constants (五常)
// -----------------------------------------------------------------------

describe("The Five Constants (五常)", () => {
  it("fiveConstants is a non-empty string", () => {
    assert.ok(typeof fiveConstants === "string");
    assert.ok(fiveConstants.length > 0);
  });

  it("fiveConstants contains all five virtue names", () => {
    assert.ok(fiveConstants.includes("Li"), "missing Li");
    assert.ok(fiveConstants.includes("Yi"), "missing Yi");
    assert.ok(fiveConstants.includes("Ren"), "missing Ren");
    assert.ok(fiveConstants.includes("Zhi"), "missing Zhi");
    assert.ok(fiveConstants.includes("Xin"), "missing Xin");
  });

  it("fiveConstants contains all five Chinese characters", () => {
    assert.ok(fiveConstants.includes("禮"), "missing 禮");
    assert.ok(fiveConstants.includes("義"), "missing 義");
    assert.ok(fiveConstants.includes("仁"), "missing 仁");
    assert.ok(fiveConstants.includes("智"), "missing 智");
    assert.ok(fiveConstants.includes("信"), "missing 信");
  });
});

// -----------------------------------------------------------------------
// Individual virtue modules
// -----------------------------------------------------------------------

describe("Individual virtue modules", () => {
  for (const name of ALL_VIRTUES) {
    describe(`${name}`, () => {
      const mod = virtueModules[name];

      it("exports a systemPrompt string", () => {
        assert.ok(typeof mod.systemPrompt === "string");
        assert.ok(mod.systemPrompt.length > 100, "systemPrompt suspiciously short");
      });

      it("exports a non-empty commandments array", () => {
        assert.ok(Array.isArray(mod.commandments));
        assert.ok(mod.commandments.length >= 7, `expected at least 7 commandments, got ${mod.commandments.length}`);
      });

      it("every commandment is a non-empty string", () => {
        for (const c of mod.commandments) {
          assert.ok(typeof c === "string", "commandment is not a string");
          assert.ok(c.length > 20, `commandment suspiciously short: "${c.slice(0, 30)}..."`);
        }
      });

      it("systemPrompt contains all its commandments", () => {
        for (const c of mod.commandments) {
          // commandments get numbered in the systemPrompt, so check for a substring
          const snippet = c.slice(0, 40);
          assert.ok(
            mod.systemPrompt.includes(snippet),
            `systemPrompt missing commandment starting with: "${snippet}"`
          );
        }
      });

      it("default export equals systemPrompt", () => {
        assert.equal(mod.default, mod.systemPrompt);
      });
    });
  }
});

// -----------------------------------------------------------------------
// compose()
// -----------------------------------------------------------------------

describe("compose()", () => {
  it("returns fiveConstants when called with no arguments", () => {
    assert.equal(compose(), fiveConstants);
  });

  it("returns a prompt containing only the requested virtues", () => {
    const result = compose("li", "xin");
    assert.ok(result.includes("Li"), "should contain Li");
    assert.ok(result.includes("Xin"), "should contain Xin");
    // Should NOT contain the other virtues' section headers
    assert.ok(!result.includes("The Way of Yi"), "should not contain Yi section");
    assert.ok(!result.includes("The Way of Ren"), "should not contain Ren section");
    assert.ok(!result.includes("The Way of Zhi"), "should not contain Zhi section");
  });

  it("single virtue works", () => {
    const result = compose("ren");
    assert.ok(result.includes("Ren"));
    assert.ok(result.includes("仁"));
  });

  it("all five virtues produces a prompt containing all sections", () => {
    const result = compose("li", "yi", "ren", "zhi", "xin");
    for (const v of ALL_VIRTUES) {
      assert.ok(result.includes(virtueModules[v].systemPrompt), `missing ${v} section`);
    }
  });
});

// -----------------------------------------------------------------------
// getCommandments()
// -----------------------------------------------------------------------

describe("getCommandments()", () => {
  for (const name of ALL_VIRTUES) {
    it(`returns the correct commandments for ${name}`, () => {
      const result = getCommandments(name);
      assert.deepEqual(result, virtueModules[name].commandments);
    });
  }
});

// -----------------------------------------------------------------------
// getAllCommandments()
// -----------------------------------------------------------------------

describe("getAllCommandments()", () => {
  it("returns a flat array of all commandments", () => {
    const all = getAllCommandments();
    const expected = ALL_VIRTUES.flatMap((v) => [...virtueModules[v].commandments]);
    assert.equal(all.length, expected.length);
    assert.deepEqual(all, expected);
  });

  it("total commandment count is reasonable", () => {
    const all = getAllCommandments();
    // 5 virtues x ~9 commandments each = ~45
    assert.ok(all.length >= 35, `expected at least 35 total commandments, got ${all.length}`);
    assert.ok(all.length <= 60, `expected at most 60 total commandments, got ${all.length}`);
  });
});

// -----------------------------------------------------------------------
// Content quality: The Master speaks
// -----------------------------------------------------------------------

describe("Content quality", () => {
  it("every virtue references 'The Master' at least once", () => {
    for (const name of ALL_VIRTUES) {
      const allText = virtueModules[name].commandments.join(" ");
      assert.ok(
        allText.includes("The Master"),
        `${name} commandments should reference 'The Master'`
      );
    }
  });

  it("commandments reference coding-specific concerns", () => {
    const allText = getAllCommandments().join(" ");
    const codingTerms = [
      "linter",
      "git",
      "test",
      "deploy",
      "secret",
      "inject",
      "eval",
      "dependency",
      "commit",
      "error",
    ];
    for (const term of codingTerms) {
      assert.ok(
        allText.toLowerCase().includes(term),
        `commandments should mention '${term}'`
      );
    }
  });

  it("no commandment is duplicated across virtues", () => {
    const all = getAllCommandments();
    const seen = new Set<string>();
    for (const c of all) {
      assert.ok(!seen.has(c), `duplicate commandment found: "${c.slice(0, 50)}..."`);
      seen.add(c);
    }
  });
});
