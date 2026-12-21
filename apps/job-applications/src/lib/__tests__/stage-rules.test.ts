import { describe, expect, it } from "vitest";
import {
  byLatestStageChange,
  currentStage,
  daysSince,
  isCalendarDay,
  isFinished,
  isFutureDate,
  localCalendarDay,
} from "@/lib/stage-rules";

const loggedAt = (time: string) => new Date(`2026-12-20T${time}:00Z`);

describe("currentStage", () => {
  it("is the Stage of the latest Stage change by date, even when it was logged earlier", () => {
    expect(
      currentStage([
        { stage: "saved", date: "2026-12-01", loggedAt: loggedAt("09:00") },
        { stage: "interviewing", date: "2026-12-10", loggedAt: loggedAt("09:01") },
        { stage: "applied", date: "2026-12-05", loggedAt: loggedAt("09:02") },
      ]),
    ).toBe("interviewing");
  });

  it("is the one logged last when two Stage changes share a date", () => {
    expect(
      currentStage([
        { stage: "offer", date: "2026-12-10", loggedAt: loggedAt("10:00") },
        { stage: "withdrawn", date: "2026-12-10", loggedAt: loggedAt("11:00") },
        { stage: "interviewing", date: "2026-12-10", loggedAt: loggedAt("09:00") },
      ]),
    ).toBe("withdrawn");
  });

  it("follows an edit that moves a Stage change's date before another", () => {
    const history = [
      { stage: "applied" as const, date: "2026-12-05", loggedAt: loggedAt("09:00") },
      { stage: "interviewing" as const, date: "2026-12-10", loggedAt: loggedAt("09:01") },
    ];
    expect(currentStage(history)).toBe("interviewing");

    const edited = [history[0], { ...history[1], date: "2026-12-01" }];
    expect(currentStage(edited)).toBe("applied");
  });

  it("falls back to the previous Stage change when the latest is deleted", () => {
    const rejected = {
      stage: "rejected" as const,
      date: "2026-12-09",
      loggedAt: loggedAt("09:00"),
    };
    const history = [
      { stage: "saved" as const, date: "2026-12-01", loggedAt: loggedAt("09:01") },
      rejected,
      { stage: "applied" as const, date: "2026-12-05", loggedAt: loggedAt("09:02") },
    ];
    expect(currentStage(history)).toBe("rejected");

    const afterDelete = history.filter((stageChange) => stageChange !== rejected);
    expect(currentStage(afterDelete)).toBe("applied");
  });
});

describe("byLatestStageChange", () => {
  it("puts the Application whose latest Stage change is newest first, whatever was logged last", () => {
    const quiet = {
      company: "Quiet",
      stageChanges: [
        { stage: "applied" as const, date: "2026-12-12", loggedAt: loggedAt("09:00") },
        { stage: "saved" as const, date: "2026-12-01", loggedAt: loggedAt("12:00") },
      ],
    };
    const backdated = {
      company: "Backdated",
      stageChanges: [{ stage: "offer" as const, date: "2026-12-08", loggedAt: loggedAt("13:00") }],
    };
    const busy = {
      company: "Busy",
      stageChanges: [
        { stage: "interviewing" as const, date: "2026-12-15", loggedAt: loggedAt("08:00") },
      ],
    };

    expect(byLatestStageChange([backdated, quiet, busy]).map((a) => a.company)).toEqual([
      "Busy",
      "Quiet",
      "Backdated",
    ]);
  });

  it("breaks a same-date tie by the Stage change logged last", () => {
    const earlier = {
      company: "Earlier",
      stageChanges: [
        { stage: "applied" as const, date: "2026-12-15", loggedAt: loggedAt("08:00") },
      ],
    };
    const later = {
      company: "Later",
      stageChanges: [{ stage: "saved" as const, date: "2026-12-15", loggedAt: loggedAt("08:30") }],
    };

    expect(byLatestStageChange([earlier, later]).map((a) => a.company)).toEqual([
      "Later",
      "Earlier",
    ]);
  });
});

describe("daysSince", () => {
  const history = [
    { stage: "applied" as const, date: "2026-11-28", loggedAt: loggedAt("09:00") },
    { stage: "saved" as const, date: "2026-11-20", loggedAt: loggedAt("10:00") },
  ];

  it("counts calendar days since the latest Stage change", () => {
    expect(daysSince(history, "2026-12-03")).toBe(5);
  });

  it("is 0 on the day of the latest Stage change", () => {
    expect(daysSince(history, "2026-11-28")).toBe(0);
  });

  it("counts across a daylight-saving change and a year end", () => {
    expect(daysSince(history, "2027-03-29")).toBe(121);
  });
});

describe("future dates", () => {
  it("refuses a date after today and accepts today and earlier", () => {
    expect(isFutureDate("2026-12-21", "2026-12-20")).toBe(true);
    expect(isFutureDate("2026-12-20", "2026-12-20")).toBe(false);
    expect(isFutureDate("2025-12-31", "2026-12-20")).toBe(false);
  });

  it("names today as a local calendar day", () => {
    expect(localCalendarDay(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
  });
});

describe("isCalendarDay", () => {
  it("accepts a real YYYY-MM-DD day, including a leap day", () => {
    expect(isCalendarDay("2026-12-20")).toBe(true);
    expect(isCalendarDay("2028-02-29")).toBe(true);
  });

  it.each(["2026-02-31", "2026-02-29", "2026-13-01", "2026-00-10", "2026-12-1", "", "today"])(
    "refuses %j",
    (value) => {
      expect(isCalendarDay(value)).toBe(false);
    },
  );
});

describe("isFinished", () => {
  it.each([
    ["saved", false],
    ["applied", false],
    ["interviewing", false],
    ["offer", false],
    ["accepted", true],
    ["rejected", true],
    ["withdrawn", true],
  ] as const)("%s is finished: %s", (stage, finished) => {
    expect(isFinished(stage)).toBe(finished);
  });
});
