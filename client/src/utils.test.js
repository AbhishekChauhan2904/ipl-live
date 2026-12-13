import { describe as d, it, expect } from "vitest";
import { describe, timeAgo, runRate, greeting, ballClass } from "./utils.js";

d("describe()", () => {
  it('single change → "<Field> updated" with value', () => {
    expect(
      describe({ changes: [{ field: "captain", value: "MS Dhoni" }] }),
    ).toMatchObject({ title: "Captain updated", single: "MS Dhoni", rows: [] });
  });
  it("multi change → ONE grouped entry listing every field", () => {
    const r = describe({
      changes: [
        { field: "wins", value: 10 },
        { field: "losses", value: 5 },
        { field: "points", value: 20 },
      ],
    });
    expect(r.title).toBe("3 fields updated");
    expect(r.rows).toEqual([
      ["Wins", "10"],
      ["Losses", "5"],
      ["Points", "20"],
    ]);
  });
});
d("helpers", () => {
  it("timeAgo", () => {
    const now = Date.now();
    expect(timeAgo(now - 30e3, now)).toBe("just now");
    expect(timeAgo(now - 2 * 60e3, now)).toBe("2 min ago");
    expect(timeAgo(now - 3 * 3600e3, now)).toBe("3 h ago");
  });
  it("runRate handles partial overs", () => {
    expect(runRate(117, "12.5")).toBe("9.12");
    expect(runRate(0, "0.0")).toBe("0.00");
  });
  it("greeting by hour", () => {
    expect(greeting(8)).toBe("Good morning");
    expect(greeting(20)).toBe("Good evening");
  });
  it("ballClass", () => {
    expect(ballClass("W")).toBe("w");
    expect(ballClass("6")).toBe("b");
    expect(ballClass("•")).toBe("");
  });
});
