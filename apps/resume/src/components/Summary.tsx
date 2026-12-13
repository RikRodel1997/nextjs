import { useTranslation } from "react-i18next";
import { translationKey } from "@/edit-mode/translationKey";

type SummaryTranslation = {
  label: string;
  summary: string;
};

export default function Summary() {
  const { t } = useTranslation();
  const { label, summary } = t("summary", { returnObjects: true }) as SummaryTranslation;

  return (
    <div className="mb-1">
      <div className="flex flex-col align-center justify-between">
        <p className="text-base font-bold mt-2" {...translationKey("summary.label")}>
          {label}
        </p>
        <hr />
        <p {...translationKey("summary.summary")}>{summary}</p>
      </div>
    </div>
  );
}
