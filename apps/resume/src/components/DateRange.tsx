import { translationKey } from "@/edit-mode/translationKey";

type DateRangeProps = {
  entryKey: string;
  startDate: string;
  endDate?: string;
  current: { label: string; key: string };
};

export function DateRange({ entryKey, startDate, endDate, current }: DateRangeProps) {
  const end =
    endDate === undefined
      ? { text: current.label, key: current.key }
      : { text: endDate, key: `${entryKey}.endDate` };

  return (
    <>
      <span {...translationKey(`${entryKey}.startDate`)}>{startDate}</span> –{" "}
      <span {...translationKey(end.key)}>{end.text}</span>
    </>
  );
}
