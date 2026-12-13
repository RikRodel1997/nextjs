import { useTranslation } from "react-i18next";
import { translationKey } from "@/edit-mode/translationKey";
import { DateRange } from "./DateRange";
import { Timeline, TimelineItem } from "./Timeline";

type Education = {
  name: string;
  type: string;
  institution: string;
  summary: string;
  startDate: string;
  endDate?: string;
};

type EducationTranslation = {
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
      <p className="text-base font-bold mt-2" {...translationKey("education.label")}>
        {label}
      </p>
      <hr />
      <Timeline>
        {education.map(({ name, type, institution, summary, startDate, endDate }, i) => {
          const key = `education.education.${i}`;
          return (
            <TimelineItem key={`${institution}-${name}-${startDate}`} variant="major">
              <p className="italic" {...translationKey(`${key}.institution`)}>
                {institution}
              </p>
              <p className="font-bold">
                <span {...translationKey(`${key}.name`)}>{name}</span> -{" "}
                <span {...translationKey(`${key}.type`)}>{type}</span>
              </p>
              <p className="text-[9px] text-[#666]">
                <DateRange
                  entryKey={key}
                  startDate={startDate}
                  endDate={endDate}
                  current={{ label: labelCurrent, key: "education.labelCurrent" }}
                />
              </p>
              <p {...translationKey(`${key}.summary`)}>{summary}</p>
            </TimelineItem>
          );
        })}
      </Timeline>
    </>
  );
}
