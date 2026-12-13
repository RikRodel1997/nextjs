# Resume

A personal, bilingual (English/Dutch) resume presenting work history, education and skills.

## Language

### Work history

**Experiences**:
The section of the resume listing every **Position**, newest first.
_Avoid_: Work history, jobs

**Position**:
One job title held at one company over a date range.
_Avoid_: Experience, role, job

**Company group**:
A run of consecutive **Positions** at the same company, shown as one entry in **Experiences**.
_Avoid_: Employer block

**Work location**:
The place shown for a **Position**, in whatever form the resume author finds most meaningful (usually "City, Country", such as the employer's head office, or "Remote").
_Avoid_: Head office, workplace, office

### Editing

**Translation file**:
One language's resume text, `public/locales/<language>/translation.json`. The resume renders only what is in the translation files.
_Avoid_: Locale file, JSON file

**Translation key**:
The dot-separated path of one value in a **Translation file**, such as `experiences.positions.0.location`.
_Avoid_: Path, i18n key

**Edit mode**:
A dev-only mode of the resume page in which clicking text opens its **Translation keys** in every language, and saving writes the **Translation files** back to disk. Its opposite is view mode, the resume as it prints.
_Avoid_: Admin, editor, CMS
