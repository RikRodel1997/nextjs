import { useTranslation } from "react-i18next";
import { BulletList } from "./BulletList";
import { Timeline, TimelineItem } from "./Timeline";

export type Experience = {
  jobTitle: string;
  company: string;
  summary: string;
  achievements?: string[];
  startDate: string;
  endDate?: string;
};

type ExperiencesTranslation = {
  label: string;
  labelCurrent: string;
  experiences: Experience[];
};

type CompanyGroup = {
  company: string;
  roles: Experience[];
};

const groupByCompany = (experiences: Experience[]): CompanyGroup[] => {
  const groups: CompanyGroup[] = [];

  for (const experience of experiences) {
    const last = groups[groups.length - 1];

    if (last && last.company === experience.company) {
      last.roles.push(experience);
    } else {
      groups.push({ company: experience.company, roles: [experience] });
    }
  }

  return groups;
};

function Role({
  experience: { jobTitle, summary, achievements, startDate, endDate },
  labelCurrent,
}: {
  experience: Experience;
  labelCurrent: string;
}) {
  return (
    <div>
      <p className="font-bold">{jobTitle}</p>
      <p className="text-[9px] text-[#666]">
        {startDate} – {endDate ?? labelCurrent}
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
  const { label, labelCurrent, experiences } = t("experiences", {
    returnObjects: true,
  }) as ExperiencesTranslation;

  return (
    <>
      <p className="text-base font-bold mt-2">{label}</p>
      <hr />
      <Timeline>
        {groupByCompany(experiences).map(({ company, roles }) => (
          <TimelineItem key={`${company}-${roles[0].startDate}`} variant="major">
            <p className="italic">{company}</p>
            {roles.length === 1 ? (
              <Role experience={roles[0]} labelCurrent={labelCurrent} />
            ) : (
              <Timeline>
                {roles.map((role) => (
                  <TimelineItem
                    key={`${role.jobTitle}-${role.company}-${role.startDate}`}
                    variant="minor"
                  >
                    <Role experience={role} labelCurrent={labelCurrent} />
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
