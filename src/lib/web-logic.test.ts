import { describe, expect, it } from "vitest";
import { detectLanguage } from "@/i18n/languages";
import { resolveApiBaseUrl } from "@/lib/api-base";
import { safeNext } from "@/lib/auth/redirect";
import { friendlyError } from "@/lib/mf/errors";
import { resolveTheme } from "@/theme/theme";

describe("resolveApiBaseUrl", () => {
  it("prefers VITE_API_BASE_URL and trims trailing slashes", () => {
    expect(resolveApiBaseUrl("https://api.example.com/", { protocol: "https:", hostname: "x" })).toBe("https://api.example.com");
  });
  it("uses port 3000 on localhost", () => {
    expect(resolveApiBaseUrl(undefined, { protocol: "http:", hostname: "localhost" })).toBe("http://localhost:3000");
    expect(resolveApiBaseUrl("", { protocol: "http:", hostname: "127.0.0.1" })).toBe("http://127.0.0.1:3000");
  });
  it("maps 8081- sandbox hosts to 3000-", () => {
    expect(resolveApiBaseUrl(undefined, { protocol: "https:", hostname: "8081-abc.example.dev" })).toBe("https://3000-abc.example.dev");
  });
  it("falls back to same origin", () => {
    expect(resolveApiBaseUrl(undefined, { protocol: "https:", hostname: "surgam.example" })).toBe("");
    expect(resolveApiBaseUrl(undefined, undefined)).toBe("");
  });
});

describe("safeNext", () => {
  it("allows same-site paths only", () => {
    expect(safeNext("/funds/123?x=1")).toBe("/funds/123?x=1");
    expect(safeNext("//evil.example")).toBe("/dashboard");
    expect(safeNext("/\\evil.example")).toBe("/dashboard");
    expect(safeNext("https://evil.example")).toBe("/dashboard");
    expect(safeNext(null)).toBe("/dashboard");
  });
});

describe("detectLanguage", () => {
  it("saved choice, then browser, then English", () => {
    expect(detectLanguage("mr", ["hi-IN"])).toBe("mr");
    expect(detectLanguage(null, ["fr-FR", "hi-IN"])).toBe("hi");
    expect(detectLanguage("xx", ["fr"])).toBe("en");
  });
});

describe("resolveTheme", () => {
  it("system follows the OS; explicit choices win", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("rose", true)).toBe("rose");
  });
});

describe("friendlyError", () => {
  it("turns network and auth errors into plain sentences", () => {
    expect(friendlyError(new Error("Failed to fetch"))).toMatch(/internet connection/);
    expect(friendlyError({ message: "x", data: { code: "UNAUTHORIZED" } })).toMatch(/sign in/);
    expect(friendlyError(null)).toBe("Something went wrong. Please try again.");
  });
});
