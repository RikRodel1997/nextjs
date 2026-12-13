import { Button } from "@repo/ui/components/button";
import type { useEditMode } from "./useEditMode";
import type { TranslationEditor } from "./useTranslationEditor";

type EditMode = ReturnType<typeof useEditMode>;

const MODES = [
  { label: "View", editing: false, className: "rounded-r-none" },
  { label: "Edit", editing: true, className: "rounded-l-none" },
] as const;

const SAVE_BUTTONS = {
  idle: { label: "Save", variant: "secondary" },
  saving: { label: "Saving…", variant: "secondary" },
  saved: { label: "Saved", variant: "secondary" },
  error: { label: "Save failed", variant: "destructive" },
} as const;

export function EditModeControls({ editMode }: { editMode: EditMode }) {
  const { editing, setEditing, editor } = editMode;

  return (
    <>
      <fieldset className="flex" aria-label="Mode">
        {MODES.map((mode) => (
          <Button
            key={mode.label}
            variant={mode.editing === editing ? "default" : "outline"}
            className={mode.className}
            aria-pressed={mode.editing === editing}
            onClick={() => setEditing(mode.editing)}
          >
            {mode.label}
          </Button>
        ))}
      </fieldset>
      <SaveButton
        editor={editor}
        className={!editing && !editor.hasChanges ? "invisible w-24" : "w-24"}
      />
    </>
  );
}

function SaveButton({ editor, className }: { editor: TranslationEditor; className: string }) {
  const { status, hasChanges } = editor;
  const { label, variant } = SAVE_BUTTONS[status.state];
  const error = status.state === "error" ? status.message : undefined;

  return (
    <>
      <Button
        variant={variant}
        className={className}
        disabled={!hasChanges || status.state === "saving"}
        title={error}
        onClick={editor.save}
      >
        {label}
      </Button>
      {error && (
        <span className="sr-only" role="alert">
          {error}
        </span>
      )}
    </>
  );
}
