import { useTranslation } from "react-i18next";
import { translationKey } from "@/edit-mode/translationKey";

type LanguagesTranslation = {
  label: string;
  languages: {
    name: string;
    proficiency: string;
  }[];
};

export default function Languages() {
  const { t } = useTranslation();
  const { label, languages } = t("languages", { returnObjects: true }) as LanguagesTranslation;

  return (
    <>
      <h3 className="font-bold mt-2" {...translationKey("languages.label")}>
        {label}
      </h3>
      <hr />
      <div className="flex flex-col gap-1">
        {languages.map(({ name, proficiency }, i) => (
          <div key={name} className="flex flex-col p-1 rounded-sm bg-[#EDE9E2]">
            <span className="font-bold" {...translationKey(`languages.languages.${i}.name`)}>
              {name}
            </span>
            <span {...translationKey(`languages.languages.${i}.proficiency`)}>{proficiency}</span>
          </div>
        ))}
      </div>
    </>
  );
}
