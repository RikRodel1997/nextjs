import { useTranslation } from "react-i18next";
import type { ContactTranslation } from "@/types";
import { Email, Link as LinkIcon, Location, Phone } from "../icons/index";

export default function Contact() {
  const { t } = useTranslation();
  const { phone, email, location, links } = (t("contact", { returnObjects: true }) ||
    []) as ContactTranslation;

  return (
    <>
      <div className="flex flex-row">
        <Phone className="mr-2 w-4 h-4" />
        <span>{phone}</span>
      </div>
      <div className="flex flex-row">
        <Location className="mr-2 w-4 h-4" />
        <span>{location}</span>
      </div>
      <div className="flex flex-row">
        <Email className="mr-2 w-4 h-4" />
        <span>{email}</span>
      </div>
      {links.map(({ url, label }) => (
        <div key={url} className="flex flex-row">
          <LinkIcon className="mr-2 w-4 h-4" />
          <a href={url} target="_blank" rel="noreferrer">
            {label}
          </a>
        </div>
      ))}
    </>
  );
}
