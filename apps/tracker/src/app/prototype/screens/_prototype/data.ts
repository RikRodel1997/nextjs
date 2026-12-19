export const STAGES = ["saved", "applied", "interviewing", "offer", "accepted", "rejected", "withdrawn"] as const;
export type Stage = (typeof STAGES)[number];
export const ACTIVE_STAGES: Stage[] = ["saved", "applied", "interviewing", "offer"];
export const FINISHED_STAGES: Stage[] = ["accepted", "rejected", "withdrawn"];

export const CHANNELS = ["company website", "job board", "recruiter", "referral", "open application"] as const;
export type Channel = (typeof CHANNELS)[number];

export type StageChange = { id: string; stage: Stage; date: string; note: string; seq: number };
export type Attachment = { id: string; name: string; url: string };

export type ApplicationFields = {
  company: string;
  title: string;
  channel: Channel;
  channelDetail: string;
  link: string;
  location: string;
  notes: string;
};

export type Application = ApplicationFields & {
  id: string;
  stageChanges: StageChange[];
  attachments: Attachment[];
};

let counter = 0;
export const nextId = () => `id${++counter}`;
export const nextSeq = () => ++counter;

export const today = () => new Date().toISOString().slice(0, 10);

export const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

export const daysSince = (date: string) =>
  Math.round((new Date(today()).getTime() - new Date(date).getTime()) / 86_400_000);

export const sortedHistory = (app: Application) =>
  [...app.stageChanges].sort((a, b) => a.date.localeCompare(b.date) || a.seq - b.seq);

export const currentChange = (app: Application) => sortedHistory(app).at(-1) as StageChange;

export const isFinished = (app: Application) => FINISHED_STAGES.includes(currentChange(app).stage);

export const emptyFields = (): ApplicationFields => ({
  company: "",
  title: "",
  channel: "job board",
  channelDetail: "",
  link: "",
  location: "",
  notes: "",
});

const change = (stage: Stage, ago: number, note = ""): StageChange => ({
  id: nextId(),
  stage,
  date: daysAgo(ago),
  note,
  seq: nextSeq(),
});

const app = (fields: Partial<ApplicationFields>, ...stageChanges: StageChange[]): Application => ({
  ...emptyFields(),
  ...fields,
  id: nextId(),
  stageChanges,
  attachments: [],
});

export const seed = (): Application[] => [
  app(
    { company: "Brunel", title: "Senior Frontend Developer", channel: "recruiter", channelDetail: "Jan at Brunel", location: "Hybrid, Utrecht" },
    change("applied", 21),
    change("interviewing", 12, "First round with team lead"),
    change("offer", 2, "€5.2k, 32 days leave"),
  ),
  app(
    { company: "Bol", title: "Software Engineer React", channel: "job board", channelDetail: "LinkedIn", link: "https://example.com/vacancy/1", location: "Hybrid, Utrecht" },
    change("saved", 9),
    change("applied", 7),
    change("interviewing", 1, "Tech interview booked"),
  ),
  app({ company: "Coolblue", title: "Frontend Engineer", channel: "company website", location: "On-site, Rotterdam" }, change("applied", 15)),
  app({ company: "Mollie", title: "Full-stack TypeScript Developer", channel: "referral", channelDetail: "Sanne" }, change("saved", 3)),
  app({ company: "Picnic", title: "Web Developer", channel: "job board", channelDetail: "Indeed" }, change("saved", 0)),
  app({ company: "Adyen", title: "Frontend Engineer", channel: "job board", channelDetail: "LinkedIn" }, change("applied", 40), change("rejected", 30, "Form rejection")),
  app({ company: "Exact", title: "React Developer", channel: "open application", location: "Delft" }, change("applied", 35), change("interviewing", 28), change("withdrawn", 20, "Salary too low")),
  app({ company: "Booking", title: "Frontend Developer II", channel: "recruiter", channelDetail: "In-house recruiter" }, change("applied", 60), change("interviewing", 50), change("offer", 45), change("rejected", 44, "Offer withdrawn")),
];
