import { Stage } from "../../generated/prisma/enums";

export type { Stage };

export const stages = Object.values(Stage);

const finishedStages: readonly Stage[] = ["accepted", "rejected", "withdrawn"];

export function isFinished(stage: Stage): boolean {
  return finishedStages.includes(stage);
}

export type StageChangeFacts = {
  stage: Stage;
  date: string;
  loggedAt: Date;
};

function compareNewestFirst(a: StageChangeFacts, b: StageChangeFacts) {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return b.loggedAt.getTime() - a.loggedAt.getTime();
}

export function newestFirst<T extends StageChangeFacts>(stageChanges: readonly T[]): T[] {
  return [...stageChanges].sort(compareNewestFirst);
}

function latestStageChange<T extends StageChangeFacts>(stageChanges: readonly T[]): T {
  const [latest] = newestFirst(stageChanges);
  if (!latest) throw new Error("An Application keeps at least one Stage change");
  return latest;
}

export function currentStage(stageChanges: readonly StageChangeFacts[]): Stage {
  return latestStageChange(stageChanges).stage;
}

export function byLatestStageChange<T extends { stageChanges: readonly StageChangeFacts[] }>(
  applications: readonly T[],
): T[] {
  return [...applications].sort((a, b) =>
    compareNewestFirst(latestStageChange(a.stageChanges), latestStageChange(b.stageChanges)),
  );
}

const dayInMs = 24 * 60 * 60 * 1000;

export function daysSince(stageChanges: readonly StageChangeFacts[], today: string): number {
  const latest = latestStageChange(stageChanges).date;
  return Math.round((Date.parse(today) - Date.parse(latest)) / dayInMs);
}

export function localCalendarDay(moment: Date): string {
  return moment.toLocaleDateString("en-CA");
}

export function isCalendarDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(day.getTime()) && day.toISOString().startsWith(value);
}

export function isFutureDate(date: string, today: string): boolean {
  return date > today;
}
