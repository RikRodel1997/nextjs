import { currentStage, isFinished, type StageChangeFacts } from "./stage-rules";

type Searchable = { company: string; vacancyTitle: string };

export function matchesSearch({ company, vacancyTitle }: Searchable, search: string): boolean {
  const query = search.trim().toLowerCase();
  return [company, vacancyTitle].some((text) => text.toLowerCase().includes(query));
}

export function isInDefaultList(application: { stageChanges: readonly StageChangeFacts[] }) {
  return !isFinished(currentStage(application.stageChanges));
}

type Selectable = { id: string; stageChanges: readonly StageChangeFacts[] };

export function selectApplication<T extends Selectable>(
  applications: readonly T[],
  id: string | undefined,
): T | undefined {
  return (
    applications.find((application) => application.id === id) ?? applications.find(isInDefaultList)
  );
}
