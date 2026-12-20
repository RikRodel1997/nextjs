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

### Job applications

**Application**:
One vacancy at one company that the resume author is pursuing or considering, tracked as it moves through stages over time. Applying twice to the same company for different vacancies is two Applications; a vacancy a recruiter brought, or one only saved for later, is still an Application.
_Avoid_: Job, lead, opportunity

**Channel**:
How an **Application** came about or was sent: the company's own website, a job board, a recruiter, a referral, or an open application.
_Avoid_: Source, method, via

**Attachment**:
A PDF kept with an **Application**, such as the vacancy text, the cover letter or the resume that was sent, known by its file name. An Application can have any number of Attachments.
_Avoid_: File, document, upload

**Stage**:
Where an **Application** currently stands: saved, applied, interviewing, offer, accepted, rejected or withdrawn. Rejected means the company said no; withdrawn means the resume author said no, including declining an offer.
_Avoid_: Status, state, phase

**Stage change**:
One dated move of an **Application** into a **Stage**, from any Stage to any other. An Application's history is its list of Stage changes, beginning with the one that puts it in its first Stage; its current Stage is that of its latest Stage change.
_Avoid_: Event, activity, transition
