import { describe, expect, it } from "vitest";
import { USER_FORM_DEFAULTS } from "./userFormDefaults";

describe("USER_FORM_DEFAULTS", () => {
  it("preserves the original new-user form defaults", () => {
    expect(USER_FORM_DEFAULTS).toEqual({
      username: "",
      displayName: "",
      email: "",
      mobile: "",
      password: "",
      userType: "STAFF",
      roleId: 0,
    });
  });
});
