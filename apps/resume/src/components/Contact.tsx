import { useTranslation } from "react-i18next";
import type { ContactTranslation } from "@/types";
import { Email, Link as LinkIcon, Phone } from "../icons/index";

export default function Contact() {
  const { t } = useTranslation();
  const { label, phone, email, links } = (t("contact", { returnObjects: true }) ||
    []) as ContactTranslation;

  return (
    <>
      <h3 className="font-bold">{label}</h3>
      <div className="flex flex-row mb-1">
        <Phone className="mr-5 w-4 h-4" />
        <span>{phone}</span>
      </div>
      <div className="flex flex-row mb-1">
        <Email className="mr-5 w-4 h-4" />
        <span>{email}</span>
      </div>
      {links.map(({ url, label }) => (
        <div key={url} className="flex flex-row mb-1">
          <LinkIcon className="mr-5 w-4 h-4" />
          <a href={url} target="_blank" rel="noreferrer">
            {label}
          </a>
        </div>
      ))}
    </>
  );
}
