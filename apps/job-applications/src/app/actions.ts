"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Channel } from "../../generated/prisma/enums";
import {
  type DetailErrors,
  type FieldName,
  fieldNames,
  type RequiredFieldName,
  requiredFieldNames,
} from "../lib/application-details";
import { prisma } from "../lib/prisma";
import {
  isCalendarDay,
  isFutureDate,
  localCalendarDay,
  type Stage,
  stages,
} from "../lib/stage-rules";

const applicationDeleted = "This Application was deleted";

export type ApplicationFormState = { errors: DetailErrors };

type DetailResult = ApplicationFormState & { deleted?: string };

function isChannel(value: string): value is Channel {
  return Object.hasOwn(Channel, value);
}

const requiredFields: Record<RequiredFieldName, (value: string) => string | undefined> = {
  company: (value: string) => (value ? undefined : "Company is required"),
  vacancyTitle: (value: string) => (value ? undefined : "Vacancy title is required"),
  channel: (value: string) => (isChannel(value) ? undefined : "Channel is required"),
};

function isRequired(name: FieldName): name is RequiredFieldName {
  return (requiredFieldNames as readonly string[]).includes(name);
}

function requiredFieldErrors(values: Record<FieldName, string>) {
  const errors: DetailErrors = {};
  for (const name of requiredFieldNames) {
    const error = requiredFields[name](values[name]);
    if (error) errors[name] = error;
  }
  return errors;
}

function field(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

export async function createApplication(
  _previous: ApplicationFormState,
  formData: FormData,
): Promise<ApplicationFormState> {
  const values = Object.fromEntries(
    fieldNames.map((name) => [name, field(formData, name)]),
  ) as Record<FieldName, string>;
  const { company, vacancyTitle, channel } = values;
  const errors = requiredFieldErrors(values);
  if (!isChannel(channel) || Object.keys(errors).length > 0) return { errors };

  const optional = (value: string) => value || null;
  const application = await prisma.application.create({
    data: {
      company,
      vacancyTitle,
      channel,
      channelDetail: optional(values.channelDetail),
      link: optional(values.link),
      location: optional(values.location),
      notes: optional(values.notes),
      stageChanges: { create: { stage: "saved", date: localCalendarDay(new Date()) } },
    },
  });

  revalidatePath("/");
  redirect(`/?id=${application.id}`);
}

function detailError(name: FieldName, value: string) {
  if (!(fieldNames as readonly string[]).includes(name)) throw new Error(`Unknown field ${name}`);
  return isRequired(name) ? requiredFields[name](value) : undefined;
}

export async function updateApplicationDetail(
  applicationId: string,
  name: FieldName,
  rawValue: string,
): Promise<DetailResult> {
  const value = rawValue.trim();
  const error = detailError(name, value);
  if (error) return { errors: { [name]: error } };

  const { count } = await prisma.application.updateMany({
    where: { id: applicationId },
    data: { [name]: value || null },
  });
  if (count === 0) return { errors: {}, deleted: applicationDeleted };
  revalidatePath("/");
  return { errors: {} };
}

export type StageChangeResult = {
  errors: Partial<Record<"stage" | "date" | "deleted", string>>;
};

function isStage(value: string): value is Stage {
  return (stages as readonly string[]).includes(value);
}

function dateError(date: string) {
  if (!isCalendarDay(date)) return "Pick a date";
  if (isFutureDate(date, localCalendarDay(new Date()))) return "The date can't be in the future";
  return undefined;
}

function readStageChange(formData: FormData) {
  const stage = field(formData, "stage");
  const date = field(formData, "date");
  const error = dateError(date);
  if (!isStage(stage)) return { errors: { stage: "Pick a Stage" } };
  if (error) return { errors: { date: error } };
  return { errors: {}, data: { stage, date, note: field(formData, "note") || null } };
}

type StageChangeData = NonNullable<ReturnType<typeof readStageChange>["data"]>;

async function saveStageChange(
  formData: FormData,
  write: (data: StageChangeData) => Promise<string | undefined>,
): Promise<StageChangeResult> {
  const { errors, data } = readStageChange(formData);
  if (!data) return { errors };
  const deleted = await write(data);
  // No revalidation here: it would unmount the form along with the typed text.
  if (deleted) return { errors: { deleted } };
  revalidatePath("/");
  return { errors };
}

export async function logStageChange(applicationId: string, formData: FormData) {
  return saveStageChange(formData, (data) =>
    prisma.$transaction(async (tx) => {
      if (!(await tx.application.count({ where: { id: applicationId } }))) {
        return applicationDeleted;
      }
      await tx.stageChange.create({ data: { ...data, applicationId } });
    }),
  );
}

export async function updateStageChange(stageChangeId: string, formData: FormData) {
  return saveStageChange(formData, async (data) => {
    const { count } = await prisma.stageChange.updateMany({ where: { id: stageChangeId }, data });
    return count === 0 ? "This Stage change was deleted" : undefined;
  });
}

export async function deleteStageChange(stageChangeId: string) {
  await prisma.$transaction(async (tx) => {
    const stageChange = await tx.stageChange.findUnique({ where: { id: stageChangeId } });
    if (!stageChange) return;
    const { applicationId } = stageChange;
    // Only a stale tab can ask to delete the last one; the refresh disables its button.
    if ((await tx.stageChange.count({ where: { applicationId } })) <= 1) return;
    await tx.stageChange.delete({ where: { id: stageChangeId } });
  });
  revalidatePath("/");
}

type AttachmentResult = { refused: string[] };

// Like common PDF readers, accept a few bytes before the header.
async function isPdf(file: File) {
  const start = new TextDecoder("latin1").decode(await file.slice(0, 1024).arrayBuffer());
  return start.includes("%PDF-");
}

export async function addAttachments(
  applicationId: string,
  formData: FormData,
): Promise<AttachmentResult> {
  const files = formData.getAll("files").filter((value) => value instanceof File);
  const checked = await Promise.all(files.map(async (file) => ({ file, pdf: await isPdf(file) })));
  const pdfs = await Promise.all(
    checked
      .filter(({ pdf }) => pdf)
      .map(async ({ file }) => ({
        applicationId,
        fileName: file.name,
        content: new Uint8Array(await file.arrayBuffer()),
      })),
  );
  if (pdfs.length > 0) await prisma.attachment.createMany({ data: pdfs });
  revalidatePath("/");
  return { refused: checked.filter(({ pdf }) => !pdf).map(({ file }) => file.name) };
}

export async function deleteAttachment(attachmentId: string) {
  await prisma.attachment.deleteMany({ where: { id: attachmentId } });
  revalidatePath("/");
}

export async function deleteApplication(applicationId: string) {
  await prisma.application.deleteMany({ where: { id: applicationId } });
  revalidatePath("/");
  redirect("/");
}
