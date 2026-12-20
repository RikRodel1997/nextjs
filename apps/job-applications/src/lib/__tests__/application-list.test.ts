import { describe, expect, it } from "vitest";
import { matchesSearch, selectApplication } from "@/lib/application-list";

const acme = { company: "Acme", vacancyTitle: "Frontend developer" };

describe("matchesSearch", () => {
  it("matches the company or the vacancy title, ignoring case and surrounding spaces", () => {
    expect(matchesSearch(acme, " aCMe ")).toBe(true);
    expect(matchesSearch(acme, "FRONTEND")).toBe(true);
    expect(matchesSearch(acme, "")).toBe(true);
  });

  it("does not match a query that spans the company and the vacancy title", () => {
    expect(matchesSearch(acme, "acme frontend")).toBe(false);
  });
});

const day = (date: string) => ({ date, loggedAt: new Date(`${date}T09:00:00Z`) });
const open = { id: "open", stageChanges: [{ stage: "applied" as const, ...day("2026-12-01") }] };
const newerOpen = {
  id: "newer-open",
  stageChanges: [{ stage: "interviewing" as const, ...day("2026-12-05") }],
};
const finished = {
  id: "finished",
  stageChanges: [{ stage: "rejected" as const, ...day("2026-12-10") }],
};

describe("selectApplication", () => {
  it("selects the Application asked for, even a finished one", () => {
    expect(selectApplication([finished, newerOpen, open], "open")).toBe(open);
    expect(selectApplication([finished, newerOpen, open], "finished")).toBe(finished);
  });

  it("otherwise selects the newest Application in the default list, which hides finished ones", () => {
    expect(selectApplication([finished, newerOpen, open], undefined)).toBe(newerOpen);
    expect(selectApplication([finished, newerOpen, open], "deleted")).toBe(newerOpen);
  });

  it("selects none when every Application is finished", () => {
    expect(selectApplication([finished], undefined)).toBeUndefined();
    expect(selectApplication([], undefined)).toBeUndefined();
  });
});
