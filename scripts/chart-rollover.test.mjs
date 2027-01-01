// scripts/chart-rollover.test.mjs
// When the clock moves into later years, the singularity portal stays between
// 2025 and 2026 and the golden age stays between 2027 and 2028. New years are
// appended after the golden age and must not move either phase.
import test from "node:test";
import assert from "node:assert/strict";

import { STACK_THROUGH_YEAR, buildModel, renderSVG } from "./cumulative.mjs";
import { attrOf, tagsWithClass } from "./chart-test-helpers.mjs";

function fixtureThrough(lastYear) {
  const grouped = [1, 4, 32, 19, 0, 0, 234, 61, 188];
  const firstGrouped = STACK_THROUGH_YEAR - (grouped.length - 1);
  const rows = grouped.map((total, i) => ({
    year: firstGrouped + i,
    total,
    source: "h2",
  }));
  const known = { 2023: 236, 2024: 1676, 2025: 2027, 2026: 7396 };
  for (let year = STACK_THROUGH_YEAR + 1; year <= lastYear; year += 1) {
    rows.push({ year, total: known[year] ?? 500, source: "h2" });
  }
  return rows;
}

function renderAt(year) {
  const now = new Date(`${year}-06-15T12:00:00Z`);
  test.mock.timers.enable({ apis: ["Date"], now });
  try {
    return renderSVG(buildModel(fixtureThrough(year)));
  } finally {
    test.mock.timers.reset();
  }
}

test("later years append after the golden age and keep both phases pinned", () => {
  for (const year of [2027, 2028, 2029, 2030]) {
    const svg = renderAt(year);

    // Singularity stays between 2025 and 2026 on every run.
    assert.ok(
      svg.includes("<title>2025 → 2026: singularity</title>"),
      `${year}: singularity must stay between 2025 and 2026`
    );

    // Year labels in plot order (stack label is "2014–22", not a bare year).
    const yearMarks = [
      ...svg.matchAll(/class="(year[^"]*)">([^<]+)</g),
    ].map((m) => ({ cls: m[1], label: m[2].trim() }));
    const allYears = yearMarks
      .filter((m) => /^20\d\d$/.test(m.label))
      .map((m) => m.label);
    const barYears = yearMarks
      .filter((m) => !m.cls.includes("year-future") && /^20\d\d$/.test(m.label))
      .map((m) => m.label);
    assert.ok(
      yearMarks.some((m) => m.label === "2028"),
      `${year}: expected a 2028 slot`
    );
    if (year > 2028) {
      assert.ok(
        barYears.some((l) => Number(l) > 2028),
        `${year}: expected a year newer than 2028 after the golden age`
      );
    }
    assert.equal(
      allYears.indexOf("2028"),
      allYears.indexOf("2027") + 1,
      `${year}: 2027 and 2028 must stay adjacent`
    );

    // Measured bar rects appear in the same order as the bare-year labels.
    const bars = [
      ...svg.matchAll(/<rect\s+x="([\d.]+)"[^>]*width="([\d.]+)"[^>]*class="bar[\s"]/g),
    ].map((m) => ({ x: Number(m[1]), w: Number(m[2]) }));
    assert.equal(
      bars.length,
      barYears.length,
      `${year}: expected one measured bar per bare-year label`
    );
    const c2027 = bars[barYears.indexOf("2027")].x + bars[barYears.indexOf("2027")].w / 2;
    // 2028 is a measured bar from 2028 on; in 2027 it is the future placeholder,
    // so read its slot span from the ghost outline instead.
    let span2028;
    if (barYears.includes("2028")) {
      span2028 = bars[barYears.indexOf("2028")];
    } else {
      const ghost = tagsWithClass(svg, "rect", "future-ghost")[0];
      assert.ok(ghost, `${year}: expected a 2028 ghost outline`);
      span2028 = {
        x: Number(attrOf(ghost, "x")),
        w: Number(attrOf(ghost, "width")),
      };
    }
    const c2028 = span2028.x + span2028.w / 2;

    const firstRay = tagsWithClass(svg, "polygon", "golden-age-ray")[0];
    assert.ok(firstRay, `${year}: expected golden age rays`);
    const pts = (attrOf(firstRay, "points") || "").trim().split(/\s+/);
    const sourceX = Number(pts[0]);
    assert.ok(
      sourceX > c2027 && sourceX < c2028,
      `${year}: golden age source ${sourceX} must sit between 2027 (${c2027}) and 2028 (${c2028})`
    );
  }
});
