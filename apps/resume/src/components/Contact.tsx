import { LinkIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ContactTranslation } from "@/types";

export default function Contact() {
  const { t } = useTranslation();
  const { phone, email, location, links } = (t("contact", { returnObjects: true }) ||
    []) as ContactTranslation;

  return (
    <>
      <div className="flex flex-row">
        <PhoneIcon className="mr-2 w-4 h-4" />
        <span>{phone}</span>
      </div>
      <div className="flex flex-row">
        <MapPinIcon className="mr-2 w-4 h-4" />
        <span>{location}</span>
      </div>
      <div className="flex flex-row">
        <MailIcon className="mr-2 w-4 h-4" />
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
