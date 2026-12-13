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
      <div className="grid grid-cols-[max-content_auto] gap-y-1 mt-1">
        {languages.map(({ name, proficiency }, i) => (
          <div key={name} className="contents">
            <span
              className="font-bold py-1 pl-2 pr-3 rounded-l-sm bg-[#EDE9E2] whitespace-nowrap"
              {...translationKey(`languages.languages.${i}.name`)}
            >
              {name}
            </span>
            <span
              className="py-1 pr-2 rounded-r-sm bg-[#EDE9E2]"
              {...translationKey(`languages.languages.${i}.proficiency`)}
            >
              {proficiency}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
