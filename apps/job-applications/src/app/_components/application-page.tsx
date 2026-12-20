import { ExternalLink } from "lucide-react";
import { vacancyUrl } from "../../lib/application-details";
import type { Application } from "../../lib/applications";
import { currentStage, newestFirst } from "../../lib/stage-rules";
import { Attachments } from "./attachments";
import { DeleteApplication } from "./delete-application";
import { DetailsEditor } from "./details-editor";
import { Timeline } from "./timeline";
import { WhatHappenedForm } from "./what-happened-form";

type ApplicationPageProps = {
  application: Application;
  today: string;
};

const sectionHeading = "mb-3 text-sm font-semibold uppercase text-muted-foreground";

export function ApplicationPage({ application, today }: ApplicationPageProps) {
  const { id, company, vacancyTitle, link, stageChanges, attachments } = application;
  const vacancy = vacancyUrl(link);
  return (
    <div className="grid max-w-5xl gap-10 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold">{company}</h1>
        <p className="mb-6 text-lg text-muted-foreground">
          {vacancyTitle}
          {vacancy && (
            <a
              href={vacancy}
              target="_blank"
              rel="noreferrer"
              aria-label="Open the vacancy"
              className="ml-2 inline-flex"
            >
              <ExternalLink className="size-4" />
            </a>
          )}
        </p>
        <WhatHappenedForm
          applicationId={id}
          currentStage={currentStage(stageChanges)}
          today={today}
        />
        <h2 className={sectionHeading}>Timeline</h2>
        <Timeline stageChanges={newestFirst(stageChanges)} today={today} />
      </div>
      <div className="flex flex-col gap-6">
        <section>
          <h2 className={sectionHeading}>Attachments</h2>
          <Attachments applicationId={id} attachments={attachments} />
        </section>
        <section aria-labelledby="details-heading">
          <h2 id="details-heading" className={sectionHeading}>
            Details
          </h2>
          <DetailsEditor application={application} />
        </section>
        <DeleteApplication application={application} />
      </div>
    </div>
  );
}
