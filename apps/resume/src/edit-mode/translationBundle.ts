export const TRANSLATION_LANGUAGES = ["en", "nl"] as const;
export type TranslationLanguage = (typeof TRANSLATION_LANGUAGES)[number];

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
export type TranslationBundle = { [key: string]: Json };

export function isTranslationLanguage(value: unknown): value is TranslationLanguage {
  return TRANSLATION_LANGUAGES.includes(value as TranslationLanguage);
}

export function isTranslationBundle(value: unknown): value is TranslationBundle {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

type Container = { [key: string]: Json } | Json[];

const isContainer = (value: Json | undefined): value is Container =>
  typeof value === "object" && value !== null;

export function getTranslation(bundle: TranslationBundle, key: string): string {
  let current: Json | undefined = bundle;
  for (const segment of key.split(".")) {
    current = isContainer(current) ? (current as Record<string, Json>)[segment] : undefined;
  }
  return typeof current === "string" ? current : "";
}

export function setTranslation(
  bundle: TranslationBundle,
  key: string,
  value: string,
): TranslationBundle {
  const next = structuredClone(bundle);
  const segments = key.split(".");
  let current: Container = next;
  for (const [i, segment] of segments.slice(0, -1).entries()) {
    const container = current as Record<string, Json>;
    if (!isContainer(container[segment])) {
      container[segment] = /^\d+$/.test(segments[i + 1]) ? [] : {};
    }
    current = container[segment] as Container;
  }
  (current as Record<string, Json>)[segments[segments.length - 1]] = value;
  return next;
}
