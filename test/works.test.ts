import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  lunyu,
  daxue,
  zhongyong,
  mengzi,
  xiaojing,
  chunqiu,
  yijing,
} from "confucious";

// -----------------------------------------------------------------------
// 論語 The Analects
// -----------------------------------------------------------------------

describe("論語 The Analects (lunyu)", () => {
  it("exports analects array", () => {
    assert.ok(Array.isArray(lunyu.analects));
    assert.ok(lunyu.analects.length >= 15, "should have at least 15 analects");
  });

  it("each analect has book, verse, and text", () => {
    for (const a of lunyu.analects) {
      assert.ok(a.book, "missing book");
      assert.ok(a.verse, "missing verse");
      assert.ok(a.text.length > 50, `analect ${a.verse} text too short`);
    }
  });

  it("verse numbers follow Roman numeral format", () => {
    for (const a of lunyu.analects) {
      assert.match(a.verse, /^[IVX]+\.\d+$/, `invalid verse format: ${a.verse}`);
    }
  });

  it("systemPrompt includes all verses", () => {
    for (const a of lunyu.analects) {
      assert.ok(
        lunyu.systemPrompt.includes(a.verse),
        `systemPrompt missing verse ${a.verse}`
      );
    }
  });

  it("references coding concepts", () => {
    const allText = lunyu.analects.map((a) => a.text).join(" ");
    assert.ok(allText.includes("PR") || allText.includes("pull request"));
    assert.ok(allText.includes("test") || allText.includes("Test"));
    assert.ok(allText.includes("code") || allText.includes("Code"));
  });
});

// -----------------------------------------------------------------------
// 大學 The Great Learning
// -----------------------------------------------------------------------

describe("大學 The Great Learning (daxue)", () => {
  it("exports eight steps", () => {
    assert.ok(Array.isArray(daxue.eightSteps));
    assert.equal(daxue.eightSteps.length, 8, "must have exactly 8 steps");
  });

  it("steps are numbered 1-8 in order", () => {
    for (let i = 0; i < 8; i++) {
      assert.equal(daxue.eightSteps[i].step, i + 1);
    }
  });

  it("each step has name, classical quote, and teaching", () => {
    for (const s of daxue.eightSteps) {
      assert.ok(s.name, "missing name");
      assert.ok(s.classical.length > 10, "classical quote too short");
      assert.ok(s.teaching.length > 100, `teaching for step ${s.step} too short`);
    }
  });

  it("exports three roots", () => {
    assert.ok(Array.isArray(daxue.threeRoots));
    assert.equal(daxue.threeRoots.length, 3, "must have exactly 3 roots");
  });

  it("systemPrompt contains all step names", () => {
    for (const s of daxue.eightSteps) {
      assert.ok(
        daxue.systemPrompt.includes(s.name),
        `missing step name: ${s.name}`
      );
    }
  });

  it("follows the progression from small to large", () => {
    const names = daxue.eightSteps.map((s) => s.name);
    // The Great Learning progresses from investigation → world peace
    assert.ok(names[0].includes("Investigate"));
    assert.ok(names[7].includes("Peace") || names[7].includes("天下"));
  });
});

// -----------------------------------------------------------------------
// 中庸 The Doctrine of the Mean
// -----------------------------------------------------------------------

describe("中庸 The Doctrine of the Mean (zhongyong)", () => {
  it("exports chapters array", () => {
    assert.ok(Array.isArray(zhongyong.chapters));
    assert.ok(zhongyong.chapters.length >= 5, "should have at least 5 chapters");
  });

  it("each chapter has number, title, and text", () => {
    for (const c of zhongyong.chapters) {
      assert.ok(typeof c.chapter === "number");
      assert.ok(c.title.length > 5);
      assert.ok(c.text.length > 100, `chapter ${c.chapter} text too short`);
    }
  });

  it("addresses the theme of balance/moderation", () => {
    const allText = zhongyong.chapters.map((c) => c.text).join(" ");
    const balanceTerms = ["too", "extreme", "balance", "Mean", "beyond", "short"];
    let found = 0;
    for (const term of balanceTerms) {
      if (allText.includes(term)) found++;
    }
    assert.ok(found >= 3, "should reference balance/moderation concepts");
  });

  it("covers practical engineering topics", () => {
    const titles = zhongyong.chapters.map((c) => c.title).join(" ");
    assert.ok(
      titles.includes("Architecture") ||
        titles.includes("Testing") ||
        titles.includes("Communication") ||
        titles.includes("Error") ||
        titles.includes("Refactor"),
      "chapters should cover engineering topics"
    );
  });
});

// -----------------------------------------------------------------------
// 孟子 The Mencius
// -----------------------------------------------------------------------

describe("孟子 The Mencius (mengzi)", () => {
  it("exports dialogues array", () => {
    assert.ok(Array.isArray(mengzi.dialogues));
    assert.ok(mengzi.dialogues.length >= 4, "should have at least 4 dialogues");
  });

  it("each dialogue has title, speakers, and dialogue text", () => {
    for (const d of mengzi.dialogues) {
      assert.ok(d.title.length > 5);
      assert.ok(Array.isArray(d.speakers));
      assert.ok(d.speakers.length >= 1);
      assert.ok(d.dialogue.length > 100, `dialogue "${d.title}" too short`);
    }
  });

  it("Mencius appears as a speaker", () => {
    const hasMencius = mengzi.dialogues.some((d) =>
      d.speakers.includes("Mencius")
    );
    assert.ok(hasMencius, "Mencius should appear as a speaker");
  });

  it("addresses agent goodness / alignment themes", () => {
    const allText = mengzi.dialogues.map((d) => d.dialogue).join(" ");
    assert.ok(
      allText.includes("good") || allText.includes("nature"),
      "should discuss inherent goodness"
    );
  });

  it("discusses the four sprouts", () => {
    const allText = mengzi.dialogues.map((d) => d.dialogue).join(" ");
    assert.ok(allText.includes("sprout"), "should mention the four sprouts");
  });
});

// -----------------------------------------------------------------------
// 孝經 The Classic of Filial Piety
// -----------------------------------------------------------------------

describe("孝經 The Classic of Filial Piety (xiaojing)", () => {
  it("exports chapters array", () => {
    assert.ok(Array.isArray(xiaojing.chapters));
    assert.ok(xiaojing.chapters.length >= 4);
  });

  it("addresses legacy code themes", () => {
    const allText = xiaojing.chapters.map((c) => c.text).join(" ");
    const legacyTerms = ["legacy", "ancestor", "original", "inherit", "maintain"];
    let found = 0;
    for (const term of legacyTerms) {
      if (allText.toLowerCase().includes(term)) found++;
    }
    assert.ok(found >= 3, "should reference legacy code concepts");
  });

  it("includes the five grades of filial service", () => {
    const grades = xiaojing.chapters.find((c) => c.title.includes("Five Grades"));
    assert.ok(grades, "should have a chapter on the five grades");
    assert.ok(grades!.text.includes("HIGHEST"));
    assert.ok(grades!.text.includes("LOWEST"));
  });

  it("discusses decommissioning", () => {
    const decom = xiaojing.chapters.find(
      (c) => c.title.includes("Mourning") || c.title.includes("Decommission")
    );
    assert.ok(decom, "should have a chapter on decommissioning/mourning");
  });
});

// -----------------------------------------------------------------------
// 春秋 The Spring and Autumn Annals
// -----------------------------------------------------------------------

describe("春秋 The Spring and Autumn Annals (chunqiu)", () => {
  it("exports annals array", () => {
    assert.ok(Array.isArray(chunqiu.annals));
    assert.ok(chunqiu.annals.length >= 3);
  });

  it("each annal has year, title, and text", () => {
    for (const a of chunqiu.annals) {
      assert.ok(a.year.includes("Year"));
      assert.ok(a.title.length > 5);
      assert.ok(a.text.length > 200, `annal "${a.title}" text too short`);
    }
  });

  it("covers incident reports, changelogs, and post-mortems", () => {
    const titles = chunqiu.annals.map((a) => a.title).join(" ");
    assert.ok(titles.includes("Incident") || titles.includes("incident"));
    assert.ok(titles.includes("CHANGELOG") || titles.includes("Changelog"));
    assert.ok(titles.includes("Post-Mortem") || titles.includes("post-mortem"));
  });

  it("discusses blameless post-mortems", () => {
    const allText = chunqiu.annals.map((a) => a.text).join(" ");
    assert.ok(
      allText.includes("BLAMELESS") || allText.includes("blameless") || allText.includes("blame"),
      "should discuss blameless post-mortems"
    );
  });

  it("discusses git history", () => {
    const gitAnnal = chunqiu.annals.find(
      (a) => a.title.includes("Git") || a.title.includes("git")
    );
    assert.ok(gitAnnal, "should have an annal about git history");
  });
});

// -----------------------------------------------------------------------
// 易經 The Book of Changes
// -----------------------------------------------------------------------

describe("易經 The Book of Changes (yijing)", () => {
  it("exports hexagrams array", () => {
    assert.ok(Array.isArray(yijing.hexagrams));
    assert.ok(yijing.hexagrams.length >= 3);
  });

  it("each hexagram has number, name, trigrams, judgment, image, and lines", () => {
    for (const h of yijing.hexagrams) {
      assert.ok(typeof h.number === "number");
      assert.ok(h.name.length > 3);
      assert.ok(h.trigrams.length > 0, "missing trigrams");
      assert.ok(h.judgment.length > 10, "judgment too short");
      assert.ok(h.image.length > 10, "image too short");
      assert.ok(Array.isArray(h.lines));
      assert.ok(h.lines.length >= 4, `hexagram ${h.number} should have at least 4 lines`);
    }
  });

  it("includes Hexagram 1 (Qian/Creative) and Hexagram 2 (Kun/Receptive)", () => {
    const h1 = yijing.hexagrams.find((h) => h.number === 1);
    const h2 = yijing.hexagrams.find((h) => h.number === 2);
    assert.ok(h1, "missing Hexagram 1");
    assert.ok(h2, "missing Hexagram 2");
    assert.ok(h1!.name.includes("Qián") || h1!.name.includes("Creative"));
    assert.ok(h2!.name.includes("Kūn") || h2!.name.includes("Receptive"));
  });

  it("discusses migration and change themes", () => {
    const allText = yijing.hexagrams
      .flatMap((h) => [h.judgment, h.image, ...h.lines])
      .join(" ");
    const changeTerms = ["migration", "deploy", "rollback", "change", "revolution"];
    let found = 0;
    for (const term of changeTerms) {
      if (allText.toLowerCase().includes(term)) found++;
    }
    assert.ok(found >= 3, "should reference migration/change concepts");
  });

  it("uses trigram unicode symbols", () => {
    const allTrigrams = yijing.hexagrams.map((h) => h.trigrams).join("");
    // Should contain at least some trigram characters (☰☱☲☳☴☵☶☷)
    assert.ok(allTrigrams.includes("☰") || allTrigrams.includes("☷"), "should use trigram unicode");
  });
});

// -----------------------------------------------------------------------
// All works export systemPrompt
// -----------------------------------------------------------------------

describe("All works export a systemPrompt", () => {
  const works = { lunyu, daxue, zhongyong, mengzi, xiaojing, chunqiu, yijing };

  for (const [name, mod] of Object.entries(works)) {
    it(`${name} has a systemPrompt string`, () => {
      assert.ok(typeof mod.systemPrompt === "string");
      assert.ok(mod.systemPrompt.length > 200, `${name} systemPrompt too short`);
    });

    it(`${name} default export equals systemPrompt`, () => {
      assert.equal(mod.default, mod.systemPrompt);
    });
  }
});
