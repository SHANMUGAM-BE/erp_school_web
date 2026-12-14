import { describe, expect, it } from "vitest";
import { ApiException } from "./ApiException";
import { unwrapApiResponse } from "./envelope";

describe("unwrapApiResponse", () => {
  it("returns data from a valid success envelope", () => {
    expect(
      unwrapApiResponse<{ id: number }>({
        status: true,
        message: "Success",
        data: { id: 7 },
        error: null,
      }),
    ).toEqual({ id: 7 });
  });

  it("throws a typed error from an error envelope", () => {
    expect(() =>
      unwrapApiResponse({
        status: false,
        message: "Request failed",
        data: null,
        error: { code: "INVALID_INPUT", details: { field: "name" } },
      }),
    ).toThrowError(
      expect.objectContaining({
        name: "ApiException",
        message: "Request failed",
        code: "INVALID_INPUT",
        details: { field: "name" },
      }),
    );
  });

  it("rejects status false even when the HTTP response succeeded", () => {
    let thrown: unknown;
    try {
      unwrapApiResponse({
        status: false,
        message: "Request failed",
        data: null,
        error: { code: "BUSINESS_ERROR", details: null },
      });
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(ApiException);
    expect(thrown).toMatchObject({ code: "BUSINESS_ERROR" });
  });

  it.each([
    null,
    [],
    { status: true, message: "Success", error: null },
    { status: true, data: {}, error: null },
    { status: true, message: "Success", data: {} },
    {
      status: false,
      message: "Request failed",
      data: null,
      error: { details: null },
    },
    {
      status: false,
      message: "Request failed",
      data: {},
      error: { code: "BAD_RESPONSE", details: null },
    },
  ])("rejects malformed or incomplete envelope %#", (value) => {
    expect(() => unwrapApiResponse(value)).toThrowError(
      expect.objectContaining({ code: "INVALID_API_RESPONSE" }),
    );
  });
});

describe("ApiException", () => {
  it("retains the message, code, details, and HTTP status", () => {
    const error = new ApiException(
      "Request failed",
      "FORBIDDEN",
      { permission: "users.write" },
      403,
    );

    expect(error).toMatchObject({
      name: "ApiException",
      message: "Request failed",
      code: "FORBIDDEN",
      details: { permission: "users.write" },
      statusCode: 403,
    });
  });
});
