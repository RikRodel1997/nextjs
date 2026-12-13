import { useTranslation } from "react-i18next";
import type { ContactTranslation } from "@/types";

export function Header() {
  const { t } = useTranslation();
  const { name, title } = t("contact", {
    returnObjects: true,
  }) as ContactTranslation;

  return (
    <header className="flex flex-row items-center justify-between gap-6 w-full mb-4 mt-3">
      <div className="flex-1 flex flex-col items-start text-left">
        <p className="text-xl font-bold mb-1">{name}</p>
        <p className="text-lg mb-1 text-[#444]">{title}</p>
      </div>
    </header>
  );
}
