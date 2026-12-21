import { prisma } from "./prisma";
import { byLatestStageChange } from "./stage-rules";

export async function loadApplications() {
  return byLatestStageChange(
    await prisma.application.findMany({
      include: {
        stageChanges: true,
        attachments: { select: { id: true, fileName: true }, orderBy: { addedAt: "asc" } },
      },
    }),
  );
}

export type Application = Awaited<ReturnType<typeof loadApplications>>[number];

export type ApplicationSummary = Pick<Application, "id" | "company" | "vacancyTitle">;
