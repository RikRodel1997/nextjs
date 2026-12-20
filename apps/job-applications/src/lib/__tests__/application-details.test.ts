import { describe, expect, it } from "vitest";
import { vacancyUrl } from "@/lib/application-details";

describe("vacancyUrl", () => {
  it.each([
    ["https://example.com/job", "https://example.com/job"],
    ["http://example.com/job", "http://example.com/job"],
    ["www.example.com/job/1", "https://www.example.com/job/1"],
    ["example.com:8080/job", "https://example.com:8080/job"],
  ])("opens %j as %j", (link, url) => {
    expect(vacancyUrl(link)).toBe(url);
  });

  it.each([null, "", "ask the recruiter", "javascript:alert(1)"])("has no URL for %j", (link) => {
    expect(vacancyUrl(link)).toBeUndefined();
  });
});
