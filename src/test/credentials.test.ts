import { describe, expect, it } from "vitest";
import {
  MSG_OTP,
  MSG_PASSWORD_MIN,
  MSG_PASSWORD_MISMATCH,
  MSG_PASSWORD_STRENGTH,
  MSG_REQUIRED,
  confirmPasswordError,
  emailError,
  newPasswordError,
  phoneError,
  sanitizeOtp,
  sanitizePhone,
} from "../lib/credentials";

describe("credentials", () => {
  it("only keeps + - _ and digits in phone input, max 50 chars", () => {
    expect(sanitizePhone("+84 (912) abc-345_678")).toBe("+84912-345_678");
    expect(sanitizePhone("1".repeat(60))).toHaveLength(50);
  });

  it("validates phone numbers after stripping - and _", () => {
    expect(phoneError("")).toBe("Vui lòng nhập số điện thoại.");
    expect(phoneError("0912-345_678")).toBeNull();
    expect(phoneError("+84912345678")).toBeNull();
    expect(phoneError("12345")).toBe("Số điện thoại không hợp lệ.");
  });

  it("validates email format", () => {
    expect(emailError("")).toBe("Vui lòng nhập email.");
    expect(emailError("abc@example.com")).toBeNull();
    expect(emailError("abc@example")).not.toBeNull();
  });

  it("applies the password policy in story order", () => {
    expect(newPasswordError("")).toBe(MSG_REQUIRED);
    expect(newPasswordError("Ab1@")).toBe(MSG_PASSWORD_MIN);
    expect(newPasswordError("abcdefg1@")).toBe(MSG_PASSWORD_STRENGTH);
    expect(newPasswordError("ABCDEFG1@")).toBe(MSG_PASSWORD_STRENGTH);
    expect(newPasswordError("Abcdefgh@")).toBe(MSG_PASSWORD_STRENGTH);
    expect(newPasswordError("Abcdefg12")).toBe(MSG_PASSWORD_STRENGTH);
    expect(newPasswordError("Cost12345@")).toBeNull();
  });

  it("checks confirm password", () => {
    expect(confirmPasswordError("Cost12345@", "")).toBe(MSG_REQUIRED);
    expect(confirmPasswordError("Cost12345@", "Cost12345!")).toBe(MSG_PASSWORD_MISMATCH);
    expect(confirmPasswordError("Cost12345@", "Cost12345@")).toBeNull();
  });

  it("keeps only 6 digits for OTP", () => {
    expect(sanitizeOtp("12a3 4567")).toBe("123456");
    expect(MSG_OTP).toBe("Vui lòng nhập đúng 6 số của mã OTP.");
  });
});
