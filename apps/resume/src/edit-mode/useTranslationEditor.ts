import { useCallback, useEffect, useState } from "react";
import i18n from "../i18n";
import {
  setTranslation,
  TRANSLATION_LANGUAGES,
  type TranslationBundle,
  type TranslationLanguage,
} from "./translationBundle";

type Bundles = Record<TranslationLanguage, TranslationBundle>;
type SaveStatus = { state: "idle" | "saving" | "saved" } | { state: "error"; message: string };

const NAMESPACE = "translation";

async function loadBundles(): Promise<Bundles> {
  const loaded = await Promise.all(
    TRANSLATION_LANGUAGES.map(async (language) => {
      const response = await fetch(`/locales/${language}/${NAMESPACE}.json`, { cache: "no-store" });
      return [language, (await response.json()) as TranslationBundle] as const;
    }),
  );
  return Object.fromEntries(loaded) as Bundles;
}

async function postTranslation(language: TranslationLanguage, bundle: TranslationBundle) {
  const response = await fetch("/api/translations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ language, bundle }),
  });
  if (response.ok) return;
  const { error } = (await response.json().catch(() => ({}))) as { error?: string };
  throw new Error(error ?? `Saving ${language} failed (${response.status})`);
}

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

export function useTranslationEditor(enabled: boolean) {
  const [saved, setSaved] = useState<Bundles | null>(null);
  const [bundles, setBundles] = useState<Bundles | null>(null);
  const [status, setStatus] = useState<SaveStatus>({ state: "idle" });

  useEffect(() => {
    if (!enabled || saved) return;
    loadBundles().then((loaded) => {
      setSaved(loaded);
      setBundles(loaded);
    });
  }, [enabled, saved]);

  const changedLanguages = TRANSLATION_LANGUAGES.filter(
    (language) =>
      saved &&
      bundles &&
      saved[language] !== bundles[language] &&
      JSON.stringify(saved[language]) !== JSON.stringify(bundles[language]),
  );
  const hasChanges = changedLanguages.length > 0;

  useEffect(() => {
    if (!hasChanges) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasChanges]);

  const update = useCallback(
    (language: TranslationLanguage, key: string, value: string) => {
      if (!bundles) return;
      const bundle = setTranslation(bundles[language], key, value);
      setBundles({ ...bundles, [language]: bundle });
      setStatus({ state: "idle" });
      i18n.addResourceBundle(language, NAMESPACE, bundle, false, true);
    },
    [bundles],
  );

  const canSave = hasChanges && status.state !== "saving";

  const save = useCallback(async () => {
    if (!canSave || !bundles) return;
    setStatus({ state: "saving" });
    try {
      await Promise.all(
        changedLanguages.map((language) => postTranslation(language, bundles[language])),
      );
      setSaved(bundles);
      setStatus({ state: "saved" });
    } catch (error) {
      setStatus({ state: "error", message: messageOf(error) });
    }
  }, [canSave, bundles, changedLanguages]);

  return { bundles, update, save, status, hasChanges };
}

export type TranslationEditor = ReturnType<typeof useTranslationEditor>;
