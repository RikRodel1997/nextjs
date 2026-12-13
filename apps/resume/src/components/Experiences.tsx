import { useTranslation } from "react-i18next";
import { translationKey } from "@/edit-mode/translationKey";
import { BulletList } from "./BulletList";
import { DateRange } from "./DateRange";
import { Timeline, TimelineItem } from "./Timeline";

type Position = {
  jobTitle: string;
  company: string;
  location: string;
  summary: string;
  achievements?: string[];
  startDate: string;
  endDate?: string;
};

type ExperiencesTranslation = {
  label: string;
  labelCurrent: string;
  positions: Position[];
};

type IndexedPosition = {
  position: Position;
  index: number;
};

type CompanyGroup = {
  company: string;
  positions: IndexedPosition[];
};

const groupByCompany = (positions: Position[]): CompanyGroup[] => {
  const groups: CompanyGroup[] = [];

  for (const [index, position] of positions.entries()) {
    const last = groups[groups.length - 1];

    if (last && last.company === position.company) {
      last.positions.push({ position, index });
    } else {
      groups.push({ company: position.company, positions: [{ position, index }] });
    }
  }

  return groups;
};

function PositionItem({
  position: {
    position: { jobTitle, location, summary, achievements, startDate, endDate },
    index,
  },
  labelCurrent,
}: {
  position: IndexedPosition;
  labelCurrent: string;
}) {
  const key = `experiences.positions.${index}`;

  return (
    <div>
      <p className="font-bold" {...translationKey(`${key}.jobTitle`)}>
        {jobTitle}
      </p>
      <p className="text-[9px] text-[#666]">
        <DateRange
          entryKey={key}
          startDate={startDate}
          endDate={endDate}
          current={{ label: labelCurrent, key: "experiences.labelCurrent" }}
        />{" "}
        · <span {...translationKey(`${key}.location`)}>{location}</span>
      </p>
      <p {...translationKey(`${key}.summary`)}>{summary}</p>
      {achievements?.length ? (
        <BulletList
          items={achievements}
          keyExtractor={(item) => item}
          renderItem={(item, i) => (
            <span {...translationKey(`${key}.achievements.${i}`)}>{item}</span>
          )}
        />
      ) : undefined}
    </div>
  );
}

export default function Experiences() {
  const { t } = useTranslation();
  const { label, labelCurrent, positions } = t("experiences", {
    returnObjects: true,
  }) as ExperiencesTranslation;

  return (
    <>
      <p className="text-base font-bold mt-2" {...translationKey("experiences.label")}>
        {label}
      </p>
      <hr />
      <Timeline>
        {groupByCompany(positions).map(({ company, positions }) => (
          <TimelineItem key={`${company}-${positions[0].position.startDate}`} variant="major">
            <p
              className="italic"
              {...translationKey(
                ...positions.map(({ index }) => `experiences.positions.${index}.company`),
              )}
            >
              {company}
            </p>
            {positions.length === 1 ? (
              <PositionItem position={positions[0]} labelCurrent={labelCurrent} />
            ) : (
              <Timeline>
                {positions.map((position) => (
                  <TimelineItem
                    key={`${position.position.jobTitle}-${position.position.company}-${position.position.startDate}`}
                    variant="minor"
                  >
                    <PositionItem position={position} labelCurrent={labelCurrent} />
                  </TimelineItem>
                ))}
              </Timeline>
            )}
          </TimelineItem>
        ))}
      </Timeline>
    </>
  );
}
