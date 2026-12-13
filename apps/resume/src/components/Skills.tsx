import { useTranslation } from "react-i18next";

type SkillItem = {
  name: string;
  proficiency: string;
};

type SkillsSection = {
  label: string;
  skills: SkillItem[];
};

export default function Skills() {
  const { t } = useTranslation();
  const { label, skills } = t("skills", {
    returnObjects: true,
  }) as SkillsSection;

  return (
    <>
      <h3 className="font-bold mt-2">{label}</h3>
      <hr />
      <div className="grid grid-cols-[max-content_auto] gap-y-1">
        {skills.map(({ name, proficiency }) => (
          <div key={name} className="contents">
            <span className="font-bold py-1.5 pl-1 pr-2 rounded-l-sm bg-[#EDE9E2] whitespace-nowrap">
              {name}
            </span>
            <span className="py-1.5 pr-1 rounded-r-sm bg-[#EDE9E2]">{proficiency}</span>
          </div>
        ))}
      </div>
    </>
  );
}
