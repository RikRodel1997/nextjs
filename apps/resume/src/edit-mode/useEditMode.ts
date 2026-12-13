import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { EDIT_MODE_ENABLED, TRANSLATION_KEY_ATTRIBUTE } from "./translationKey";
import { useTranslationEditor } from "./useTranslationEditor";

const EDIT_PARAM = "edit";

const isSaveShortcut = (event: KeyboardEvent) =>
  (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s";

export function useEditMode() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const editing = EDIT_MODE_ENABLED && searchParams.has(EDIT_PARAM);
  const editor = useTranslationEditor(editing);
  const [selected, setSelected] = useState<string | null>(null);
  const activeSelection = editing ? selected : null;
  const save = useRef(editor.save);
  save.current = editor.save;

  const setEditing = (on: boolean) => {
    const params = new URLSearchParams(searchParams.toString());
    if (on) params.set(EDIT_PARAM, "");
    else params.delete(EDIT_PARAM);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
    if (!on) setSelected(null);
  };

  useEffect(() => {
    if (!activeSelection) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelected(null);
      } else if (isSaveShortcut(event)) {
        event.preventDefault(); // not the browser's "Save page as"
        save.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeSelection]);

  const onClickCapture = (event: MouseEvent) => {
    if (!editing) return;
    event.preventDefault();
    const marked = (event.target as Element).closest(`[${TRANSLATION_KEY_ATTRIBUTE}]`);
    const keys = marked?.getAttribute(TRANSLATION_KEY_ATTRIBUTE);
    if (keys) setSelected(keys);
  };

  return {
    available: EDIT_MODE_ENABLED,
    editing,
    setEditing,
    editor,
    selected: activeSelection,
    close: () => setSelected(null),
    onClickCapture,
  };
}
