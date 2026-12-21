export const fieldNames = [
  "company",
  "vacancyTitle",
  "channel",
  "channelDetail",
  "link",
  "location",
  "notes",
] as const;

export type FieldName = (typeof fieldNames)[number];

export const requiredFieldNames = ["company", "vacancyTitle", "channel"] as const;

export type RequiredFieldName = (typeof requiredFieldNames)[number];

export type DetailErrors = Partial<Record<RequiredFieldName, string>>;

export function vacancyUrl(link: string | null) {
  if (!link) return undefined;
  const url = /^https?:\/\//i.test(link) ? link : `https://${link}`;
  return URL.canParse(url) ? url : undefined;
}
