import { describe, expect, it } from "vitest";
import { createNewSettingDraft } from "./settingsDefaults";

describe("createNewSettingDraft", () => {
  it("preserves the defaults used by Add setting", () => {
    expect(createNewSettingDraft()).toEqual({
      settingGroup: "General",
      settingKey: "",
      settingValue: "",
    });
  });
});
