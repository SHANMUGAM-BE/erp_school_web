import { describe, expect, it } from "vitest";
import { settingSchema } from "./settingSchema";

const validSetting = {
  settingGroup: "<b>General</b>",
  settingKey: " timezone ",
  settingValue: "Asia/Kolkata",
};

describe("settingSchema", () => {
  it("preserves existing group stripping and key trimming", () => {
    expect(settingSchema.parse(validSetting)).toEqual({
      settingGroup: "General",
      settingKey: "timezone",
      settingValue: "Asia/Kolkata",
    });
  });

  it("accepts existing maximum field lengths", () => {
    expect(
      settingSchema.safeParse({
        settingGroup: "G".repeat(80),
        settingKey: "k".repeat(100),
        settingValue: "v".repeat(4000),
      }).success,
    ).toBe(true);
  });

  it.each([
    { ...validSetting, settingGroup: "<b></b>" },
    { ...validSetting, settingGroup: "G".repeat(81) },
    { ...validSetting, settingKey: " " },
    { ...validSetting, settingKey: "k".repeat(101) },
    { ...validSetting, settingValue: "v".repeat(4001) },
  ])("rejects values outside the existing validation rules", (setting) => {
    expect(settingSchema.safeParse(setting).success).toBe(false);
  });
});
