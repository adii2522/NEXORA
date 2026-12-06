import { describe, expect, it } from "vitest";
import { containsUnsafeMarkup, sanitizePlainText, sanitizeTag } from "@/lib/sanitize";

describe("sanitize helpers", () => {
  it("strips HTML tags, script blocks, and unsafe URI schemes", () => {
    const dirty =
      'Hello <script>alert("xss")</script><b>World</b> javascript:void(0) onclick=hack()';
    const clean = sanitizePlainText(dirty);
    expect(clean).toBe("Hello World void(0) hack()");
    expect(clean).not.toContain("<script>");
    expect(clean).not.toContain("javascript:");
  });

  it("detects unsafe markup patterns before sanitization", () => {
    expect(containsUnsafeMarkup("<script>alert(1)</script>")).toBe(true);
    expect(containsUnsafeMarkup("<img src=x onerror=alert(1)>")).toBe(true);
    expect(containsUnsafeMarkup("javascript:alert(1)")).toBe(true);
    expect(containsUnsafeMarkup("Adaptive WCAG AAA navigation flow")).toBe(false);
  });

  it("normalizes tags safely", () => {
    expect(sanitizeTag("  Spatial UI <script>! ")).toBe("Spatial UI");
    expect(sanitizeTag("WCAG-2.1/AAA")).toBe("WCAG-2.1/AAA");
  });
});
