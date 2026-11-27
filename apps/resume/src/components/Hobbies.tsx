import { useTranslation } from "react-i18next";

type HobbiesTranslation = {
  label: string;
  hobbies: string;
};

export default function Hobbies() {
  const { t } = useTranslation();
  const { label, hobbies } = t("hobbies", { returnObjects: true }) as HobbiesTranslation;

  return (
    <>
      <h3 className="font-bold mt-2 mb-1">{label}</h3>
      <div className="py-1 pl-2 pr-3 rounded-sm bg-white">
        <span>{hobbies}</span>
      </div>
    </>
  );
}
