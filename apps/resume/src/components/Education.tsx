import { useTranslation } from "react-i18next";
import { Timeline, TimelineItem } from "./Timeline";

type Education = {
  name: string;
  type: string;
  institution: string;
  summary: string;
  startDate: string;
  endDate?: string;
};

export type EducationTranslation = {
  label: string;
  labelCurrent: string;
  education: Education[];
};

export default function Education() {
  const { t } = useTranslation();
  const { label, labelCurrent, education } = t("education", {
    returnObjects: true,
  }) as EducationTranslation;

  return (
    <>
      <p className="text-base font-bold mt-2">{label}</p>
      <hr />
      <Timeline>
        {education.map(({ name, type, institution, summary, startDate, endDate }) => (
          <TimelineItem key={`${institution}-${name}-${startDate}`} variant="major">
            <p className="italic">{type}</p>
            <p className="italic">{name}</p>
            <p className="text-sm text-gray-600">{institution}</p>
            <p className="text-[9px] text-[#666]">
              {startDate} – {endDate ?? labelCurrent}
            </p>
            <p>{summary}</p>
          </TimelineItem>
        ))}
      </Timeline>
    </>
  );
}
