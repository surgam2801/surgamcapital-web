import { describe, expect, it } from "vitest";
import { digitsOnly, mobileFromInput, validateAadhaar, validateMobile, validateNewPassword, validateOtp, validatePan } from "./validators";

describe("investor validators", () => {
  it("OTP needs exactly six digits", () => {
    expect(validateOtp("")).toBe("validation.otpEmpty");
    expect(validateOtp("12345")).toBe("validation.otpSixDigits");
    expect(validateOtp("123456")).toBeNull();
  });
  it("PAN, Aadhaar and mobile follow the mobile rules", () => {
    expect(validatePan("ABCDE1234F")).toBeNull();
    expect(validatePan("abcde1234f")).toBe("validation.pan");
    expect(validateAadhaar("234567890123")).toBeNull();
    expect(validateAadhaar("134567890123")).toBe("validation.aadhaar");
    expect(validateMobile("9876543210")).toBeNull();
    expect(validateMobile("5876543210")).toBe("validation.mobile");
  });
  it("new passwords need 12 characters", () => {
    expect(validateNewPassword("short")).toBe("validation.password12");
    expect(validateNewPassword("long-enough-pw")).toBeNull();
  });
  it("normalises pasted numbers", () => {
    expect(mobileFromInput("+91 98765 43210")).toBe("9876543210");
    expect(digitsOnly("12ab34567", 6)).toBe("123456");
  });
});
