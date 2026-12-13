import { Button } from "@repo/ui/components/button";
import { XIcon } from "lucide-react";
import {
  getTranslation,
  TRANSLATION_LANGUAGES,
  type TranslationBundle,
  type TranslationLanguage,
} from "./translationBundle";
import { TRANSLATION_KEY_ATTRIBUTE } from "./translationKey";
import type { useEditMode } from "./useEditMode";
import type { TranslationEditor } from "./useTranslationEditor";

export const EDIT_PANEL_WIDTH = 520;

const LANGUAGE_NAMES: Record<TranslationLanguage, string> = {
  en: "English",
  nl: "Nederlands",
};

type EditPanelProps = {
  editMode: ReturnType<typeof useEditMode>;
  shownLanguage: string;
};

export function EditPanel({
  editMode: { selected, editor, close },
  shownLanguage,
}: EditPanelProps) {
  const { bundles } = editor;
  if (!selected || !bundles) return null;
  const keys = selected.split(" ");

  return (
    <>
      <style>{`@media screen { [${TRANSLATION_KEY_ATTRIBUTE}="${CSS.escape(selected)}"] { outline: 2px solid #2563eb; outline-offset: 1px; border-radius: 2px; } }`}</style>
      <aside
        className="no-print fixed top-(--preview-toolbar-height) right-0 bottom-0 z-20 flex flex-col border-l bg-[#f7f3ec] shadow-2xl"
        style={{ width: EDIT_PANEL_WIDTH }}
        aria-label="Edit text"
        data-testid="edit-panel"
      >
        <div className="flex items-center gap-2 border-b bg-[#d5c4a1] px-4 py-2">
          <h2 className="font-bold">Edit text</h2>
          <span className="text-xs text-[#5a4a2a]">{fieldCount(keys.length)}</span>
          <span className="flex-1" />
          <Button variant="ghost" size="icon-sm" onClick={close} aria-label="Close">
            <XIcon />
          </Button>
        </div>
        <div className="flex-1 space-y-6 overflow-auto p-4">
          {keys.map((key) => (
            <section key={key} className="space-y-2">
              <h3 className="font-mono text-[11px] text-gray-500">{key}</h3>
              {TRANSLATION_LANGUAGES.map((language) => (
                <TranslationField
                  key={language}
                  editor={editor}
                  bundle={bundles[language]}
                  language={language}
                  translationKey={key}
                  shown={language === shownLanguage}
                />
              ))}
            </section>
          ))}
        </div>
      </aside>
    </>
  );
}

const fieldCount = (count: number) => `${count} ${count === 1 ? "field" : "fields"}`;

type TranslationFieldProps = {
  editor: TranslationEditor;
  bundle: TranslationBundle;
  language: TranslationLanguage;
  translationKey: string;
  shown: boolean;
};

function TranslationField({
  editor,
  bundle,
  language,
  translationKey,
  shown,
}: TranslationFieldProps) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center gap-2 text-xs font-bold">
        {LANGUAGE_NAMES[language]}
        {shown && (
          <span className="rounded bg-blue-100 px-1 font-normal text-blue-800">on the page</span>
        )}
      </span>
      <textarea
        className="field-sizing-content min-h-11 w-full rounded-md border bg-white p-2 text-[15px] leading-relaxed"
        value={getTranslation(bundle, translationKey)}
        onChange={(event) => editor.update(language, translationKey, event.target.value)}
      />
    </label>
  );
}
