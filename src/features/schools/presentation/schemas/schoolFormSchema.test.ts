import { describe, expect, it } from "vitest";
import { schoolFormSchema } from "./schoolFormSchema";

const validInput = {
  schoolCode: " north ",
  name: "  North Academy  ",
  address: "1 School Road",
  phone: "123456789",
  email: "office@example.test",
  board: "State",
  timezone: "Asia/Kolkata",
  currency: "INR",
};

describe("schoolFormSchema", () => {
  it("keeps the existing school code and name normalization", () => {
    expect(schoolFormSchema.parse(validInput)).toMatchObject({
      schoolCode: "NORTH",
      name: "North Academy",
    });
  });

  it.each([
    { ...validInput, schoolCode: "!" },
    { ...validInput, name: "A" },
    { ...validInput, email: "not-an-email" },
    { ...validInput, currency: "IN" },
  ])("rejects values that violate existing school form rules", (input) => {
    expect(schoolFormSchema.safeParse(input).success).toBe(false);
  });
});
