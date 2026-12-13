export const EDIT_MODE_ENABLED = process.env.NODE_ENV !== "production";

export const TRANSLATION_KEY_ATTRIBUTE = "data-translation-key";

export function translationKey(...keys: string[]): { [TRANSLATION_KEY_ATTRIBUTE]?: string } {
  return EDIT_MODE_ENABLED ? { [TRANSLATION_KEY_ATTRIBUTE]: keys.join(" ") } : {};
}
