import { describe, expect, it } from "vitest";
import {
  firstLevel,
  registerLevels,
  validateHeader,
} from "../../src/levels/registry";
describe("level header", () => {
  it("selects the intended coast and level music", () => {
    expect(firstLevel.id).toBe("frostfall-coast");
    expect(firstLevel.music).toBe("frostfall");
    expect(firstLevel.routes).toHaveLength(3);
  });
  it.each([
    null,
    {},
    { schemaVersion: 2 },
    { id: "../test" },
    { title: " " },
    { music: "absent" },
    { previewLayers: ["unknown"] },
    { previewLayers: ["constructor"] },
    { routes: ["A", "B", "A"] },
    { routes: ["A", "B"] },
  ])("rejects invalid data %j", (patch) => {
    expect(() =>
      validateHeader(
        patch === null || !Object.keys(patch).length
          ? patch
          : { ...firstLevel, ...patch },
      ),
    ).toThrow();
  });
  it("does not overwrite duplicate keys", () =>
    expect(() => registerLevels([firstLevel, firstLevel])).toThrow(
      /Duplicate/,
    ));
});
