import { connection } from "next/server";
import { selectApplication } from "../lib/application-list";
import { type Application, loadApplications } from "../lib/applications";
import { localCalendarDay } from "../lib/stage-rules";
import { ApplicationList } from "./_components/application-list";
import { ApplicationPage } from "./_components/application-page";
import { NewApplicationForm } from "./_components/new-application-form";

type HomeProps = {
  searchParams: Promise<{ id?: string; new?: string }>;
};

function SelectedApplication({
  application,
  today,
}: {
  application: Application | undefined;
  today: string;
}) {
  if (!application) return <p className="text-muted-foreground">Pick an Application.</p>;
  return <ApplicationPage key={application.id} application={application} today={today} />;
}

export default async function Home({ searchParams }: HomeProps) {
  await connection();
  const { id, new: creating } = await searchParams;
  const today = localCalendarDay(new Date());
  const applications = await loadApplications();
  const selected = creating === undefined ? selectApplication(applications, id) : undefined;

  return (
    <div className="md:grid md:h-screen md:grid-cols-[320px_1fr]">
      <aside className="flex flex-col gap-3 border-b p-4 md:overflow-y-auto md:border-r md:border-b-0 md:pb-20">
        <ApplicationList applications={applications} selectedId={selected?.id} today={today} />
      </aside>
      <main className="p-4 md:overflow-y-auto md:p-8 md:pb-24">
        {creating === undefined ? (
          <SelectedApplication application={selected} today={today} />
        ) : (
          <div className="max-w-2xl">
            <h1 className="mb-6 text-2xl font-semibold">New Application</h1>
            <NewApplicationForm />
          </div>
        )}
      </main>
    </div>
  );
}
