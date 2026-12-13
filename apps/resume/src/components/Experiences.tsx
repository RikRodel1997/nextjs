import { useTranslation } from "react-i18next";
import { BulletList } from "./BulletList";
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

type CompanyGroup = {
  company: string;
  positions: Position[];
};

const groupByCompany = (positions: Position[]): CompanyGroup[] => {
  const groups: CompanyGroup[] = [];

  for (const position of positions) {
    const last = groups[groups.length - 1];

    if (last && last.company === position.company) {
      last.positions.push(position);
    } else {
      groups.push({ company: position.company, positions: [position] });
    }
  }

  return groups;
};

function PositionItem({
  position: { jobTitle, location, summary, achievements, startDate, endDate },
  labelCurrent,
}: {
  position: Position;
  labelCurrent: string;
}) {
  return (
    <div>
      <p className="font-bold">{jobTitle}</p>
      <p className="text-[9px] text-[#666]">
        {startDate} – {endDate ?? labelCurrent} · {location}
      </p>
      <p>{summary}</p>
      {achievements?.length ? (
        <BulletList
          items={achievements}
          keyExtractor={(item) => item}
          renderItem={(item) => <>{item}</>}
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
      <p className="text-base font-bold mt-2">{label}</p>
      <hr />
      <Timeline>
        {groupByCompany(positions).map(({ company, positions }) => (
          <TimelineItem key={`${company}-${positions[0].startDate}`} variant="major">
            <p className="italic">{company}</p>
            {positions.length === 1 ? (
              <PositionItem position={positions[0]} labelCurrent={labelCurrent} />
            ) : (
              <Timeline>
                {positions.map((position) => (
                  <TimelineItem
                    key={`${position.jobTitle}-${position.company}-${position.startDate}`}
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
