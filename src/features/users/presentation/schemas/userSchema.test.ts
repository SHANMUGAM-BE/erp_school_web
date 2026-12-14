import { describe, expect, it } from "vitest";
import { userSchema } from "./userSchema";

const validUser = {
  username: " Teacher.One ",
  displayName: " Teacher One ",
  email: "teacher@example.test",
  mobile: "+1 (555) 123-4567",
  password: "A".repeat(12),
  userType: "STAFF",
  roleId: 7,
};

describe("userSchema", () => {
  it("preserves username, display-name, and mobile normalization", () => {
    expect(userSchema.parse(validUser)).toEqual({
      ...validUser,
      username: "teacher.one",
      displayName: "Teacher One",
      mobile: "15551234567",
    });
  });

  it("accepts existing maximum field lengths", () => {
    expect(
      userSchema.safeParse({
        username: "u".repeat(80),
        displayName: "N".repeat(300),
        email: "user@example.test",
        mobile: "1".repeat(20),
        password: "P".repeat(128),
        userType: "STUDENT",
        roleId: 1,
      }).success,
    ).toBe(true);
  });

  it.each([
    { ...validUser, username: "ab" },
    { ...validUser, username: "u".repeat(81) },
    { ...validUser, username: "bad name" },
    { ...validUser, displayName: "A" },
    { ...validUser, displayName: "N".repeat(301) },
    { ...validUser, email: "not-an-email" },
    { ...validUser, mobile: "123456" },
    { ...validUser, mobile: "1".repeat(21) },
    { ...validUser, password: "P".repeat(11) },
    { ...validUser, password: "P".repeat(129) },
    { ...validUser, userType: "ADMIN" },
    { ...validUser, roleId: 0 },
    { ...validUser, roleId: 1.5 },
  ])("rejects values outside the existing user validation rules", (user) => {
    expect(userSchema.safeParse(user).success).toBe(false);
  });
});
