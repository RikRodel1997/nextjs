import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useReactToPrint } from "react-to-print";
import "./i18n";
import "./resume.css";
import "@repo/ui/globals.css";
import { Button } from "@repo/ui/components/button";
import { LanguageSelector } from "./components/LanguageSelector";
import { EditModeControls } from "./edit-mode/EditModeControls";
import { EDIT_PANEL_WIDTH, EditPanel } from "./edit-mode/EditPanel";
import { useEditMode } from "./edit-mode/useEditMode";
import Resume from "./Resume";

export const App = () => {
  const { i18n } = useTranslation();
  const [lang, setLang] = useState(i18n.language);
  const contentRef = useRef<HTMLDivElement>(null);
  const reactToPrintFn = useReactToPrint({ contentRef });
  const editMode = useEditMode();
  const { editing, selected } = editMode;

  const handleLanguageChange = (e: string) => {
    setLang(e);
    i18n.changeLanguage(e);
  };

  return (
    <div className="preview">
      <div className="preview-toolbar no-print">
        <LanguageSelector
          languages={[
            { label: "Nederlands", value: "nl" },
            { label: "English", value: "en" },
          ]}
          value={lang}
          onChange={handleLanguageChange}
        />
        <Button onClick={reactToPrintFn} data-testid="print-button">
          Print
        </Button>
        {editMode.available && <EditModeControls editMode={editMode} />}
      </div>
      <div
        className="preview-sheet"
        style={{ paddingRight: selected ? EDIT_PANEL_WIDTH : undefined }}
      >
        <div
          ref={contentRef}
          className={editing ? "editing" : undefined}
          onClickCapture={editMode.onClickCapture}
        >
          <Resume />
        </div>
      </div>
      <EditPanel editMode={editMode} shownLanguage={lang} />
    </div>
  );
};
