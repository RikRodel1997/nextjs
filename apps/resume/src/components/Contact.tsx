import { LinkIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { translationKey } from "@/edit-mode/translationKey";
import type { ContactTranslation } from "@/types";

export default function Contact() {
  const { t } = useTranslation();
  const { phone, email, location, links } = (t("contact", { returnObjects: true }) ||
    []) as ContactTranslation;

  return (
    <>
      <div className="flex flex-row">
        <PhoneIcon className="mr-2 w-4 h-4" />
        <span {...translationKey("contact.phone")}>{phone}</span>
      </div>
      <div className="flex flex-row">
        <MapPinIcon className="mr-2 w-4 h-4" />
        <span {...translationKey("contact.location")}>{location}</span>
      </div>
      <div className="flex flex-row">
        <MailIcon className="mr-2 w-4 h-4" />
        <span {...translationKey("contact.email")}>{email}</span>
      </div>
      {links.map(({ url, label }, i) => (
        <div key={url} className="flex flex-row">
          <LinkIcon className="mr-2 w-4 h-4" />
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            {...translationKey(`contact.links.${i}.label`, `contact.links.${i}.url`)}
          >
            {label}
          </a>
        </div>
      ))}
    </>
  );
}
