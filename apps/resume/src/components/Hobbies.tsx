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
      <h3 className="font-bold mt-2">{label}</h3>
      <hr />
      <div className="py-1 pl-2 pr-3 rounded-sm bg-[#EDE9E2] mt-1">
        <span>{hobbies}</span>
      </div>
    </>
  );
}
