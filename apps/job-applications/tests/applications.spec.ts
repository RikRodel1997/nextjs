import { readFile } from "node:fs/promises";
import { expect, type Page, type TestInfo, test } from "@playwright/test";

function uniqueName(label: string, testInfo: TestInfo) {
  return `${label} ${testInfo.project.name} ${Math.random().toString(36).slice(2, 8)}`;
}

async function openNewApplicationForm(page: Page) {
  await page.goto("/");
  await page.getByRole("link", { name: "New Application" }).click();
  await expect(page.getByRole("heading", { name: "New Application" })).toBeVisible();
}

async function chooseChannel(page: Page, channel: string) {
  await page.getByRole("combobox", { name: "Channel" }).click();
  await page.getByRole("option", { name: channel }).click();
}

const applicationList = (page: Page) => page.getByRole("navigation", { name: "Applications" });

test("a new Application starts on saved, shows in the list and is selected", async ({
  page,
}, testInfo) => {
  const company = uniqueName("Acme", testInfo);
  await openNewApplicationForm(page);

  await page.getByLabel("Company").fill(company);
  await page.getByLabel("Vacancy title").fill("Frontend developer");
  await chooseChannel(page, "Job board");
  await page.getByLabel("Channel detail").fill("LinkedIn");
  await page.getByRole("button", { name: "Add Application" }).click();

  const row = applicationList(page).getByRole("link", { name: new RegExp(company) });
  await expect(row).toBeVisible();
  await expect(row).toContainText("Frontend developer");
  await expect(row).toContainText("saved");
  await expect(row).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { level: 1, name: company })).toBeVisible();
});

test("saving without company, vacancy title or Channel is refused", async ({ page }, testInfo) => {
  const missingField = async (error: string, fill: (company: string) => Promise<void>) => {
    const company = uniqueName("Refused", testInfo);
    await openNewApplicationForm(page);
    await fill(company);
    await page.getByRole("button", { name: "Add Application" }).click();
    await expect(page.getByText(error)).toBeVisible();
    await expect(page.getByRole("heading", { name: "New Application" })).toBeVisible();
    await expect(
      applicationList(page).getByRole("link", { name: new RegExp(company) }),
    ).toHaveCount(0);
  };

  await missingField("Company is required", async () => {
    await page.getByLabel("Vacancy title").fill("Backend developer");
    await chooseChannel(page, "Recruiter");
  });
  await missingField("Vacancy title is required", async (company) => {
    await page.getByLabel("Company").fill(company);
    await chooseChannel(page, "Recruiter");
  });
  await missingField("Channel is required", async (company) => {
    await page.getByLabel("Company").fill(company);
    await page.getByLabel("Vacancy title").fill("Backend developer");
  });
});

async function addApplication(page: Page, company: string) {
  await openNewApplicationForm(page);
  await page.getByLabel("Company").fill(company);
  await page.getByLabel("Vacancy title").fill("Developer");
  await chooseChannel(page, "Referral");
  await page.getByRole("button", { name: "Add Application" }).click();
  await expect(page.getByRole("heading", { level: 1, name: company })).toBeVisible();
}

const applicationRow = (page: Page, company: string) =>
  applicationList(page).getByRole("link", { name: new RegExp(company) });

async function expectAbove(page: Page, upper: string, lower: string) {
  await expect(async () => {
    const rows = await applicationList(page).getByRole("link").allInnerTexts();
    const position = (company: string) => rows.findIndex((row) => row.includes(company));
    expect(position(upper)).toBeGreaterThanOrEqual(0);
    expect(position(upper)).toBeLessThan(position(lower));
  }).toPass();
}

async function openApplication(page: Page, company: string) {
  await applicationRow(page, company).click();
  await expect(page.getByRole("heading", { level: 1, name: company })).toBeVisible();
}

const whatHappened = (page: Page) => page.getByRole("form", { name: "What happened?" });
const timeline = (page: Page) => page.getByRole("list", { name: "Timeline" });
const timelineEntry = (page: Page, text: string) =>
  timeline(page).getByRole("listitem").filter({ hasText: text });

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toLocaleDateString("en-CA");
}

async function logStageChange(page: Page, stage: string, note: string, date = daysAgo(0)) {
  const form = whatHappened(page);
  await form.getByRole("radio", { name: stage }).click();
  await form.getByLabel("Note").fill(note);
  await form.getByLabel("Date").fill(date);
  await form.getByRole("button", { name: "Log" }).click();
}

test("logging what happened moves the Stage pill, adds a timeline entry and moves the Application to the top", async ({
  page,
}, testInfo) => {
  const older = uniqueName("Older", testInfo);
  const newer = uniqueName("Newer", testInfo);
  await addApplication(page, older);
  await addApplication(page, newer);
  await expectAbove(page, newer, older);

  await openApplication(page, older);
  await logStageChange(page, "applied", "Sent CV and cover letter");

  await expect(timelineEntry(page, "Sent CV and cover letter")).toContainText("applied");
  await expect(timelineEntry(page, "Sent CV and cover letter")).toContainText("current");
  await expect(timelineEntry(page, "saved")).not.toContainText("current");
  await expect(applicationRow(page, older)).toContainText("applied");
  await expectAbove(page, older, newer);
  await expect(whatHappened(page).getByLabel("Note")).toHaveValue("");
});

test("backdating, editing and deleting Stage changes keep the current Stage and list order right", async ({
  page,
}, testInfo) => {
  const tracked = uniqueName("Tracked", testInfo);
  const other = uniqueName("Other", testInfo);
  await addApplication(page, tracked);
  await addApplication(page, other);
  await openApplication(page, tracked);

  await logStageChange(page, "applied", "Applied last week", daysAgo(7));
  await expect(timelineEntry(page, "Applied last week")).toBeVisible();
  await expect(applicationRow(page, tracked)).toContainText("saved");
  await expectAbove(page, other, tracked);

  await logStageChange(page, "interviewing", "First round");
  await expect(applicationRow(page, tracked)).toContainText("interviewing");
  await expectAbove(page, tracked, other);

  await timelineEntry(page, "First round")
    .getByRole("button", { name: "Edit Stage change" })
    .click();
  const editing = timeline(page).getByRole("form", { name: "Edit Stage change" });
  await editing.getByLabel("Date").fill(daysAgo(14));
  await editing.getByLabel("Note").fill("First round, two weeks ago");
  await editing.getByRole("button", { name: "Save" }).click();
  await expect(timelineEntry(page, "First round, two weeks ago")).toBeVisible();
  await expect(applicationRow(page, tracked)).toContainText("saved");
  await expectAbove(page, other, tracked);

  await timelineEntry(page, "saved").getByRole("button", { name: "Delete Stage change" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(timelineEntry(page, "saved")).toHaveCount(0);
  await expect(timelineEntry(page, "Applied last week")).toContainText("current");
  await expect(applicationRow(page, tracked)).toContainText("applied");
  await expectAbove(page, other, tracked);

  await timelineEntry(page, "Applied last week")
    .getByRole("button", { name: "Delete Stage change" })
    .click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(timelineEntry(page, "Applied last week")).toHaveCount(0);
  await expect(
    timelineEntry(page, "First round").getByRole("button", { name: "Delete Stage change" }),
  ).toBeDisabled();
});

test("a Stage change dated in the future is refused", async ({ page }, testInfo) => {
  const company = uniqueName("Future", testInfo);
  await addApplication(page, company);

  await logStageChange(page, "offer", "Not yet", daysAgo(-1));
  await expect(whatHappened(page).getByText("The date can't be in the future")).toBeVisible();
  await expect(timelineEntry(page, "Not yet")).toHaveCount(0);
  await expect(applicationRow(page, company)).toContainText("saved");
});

test("a Stage change dated on a day that doesn't exist is refused", async ({ page }, testInfo) => {
  const company = uniqueName("NoSuchDay", testInfo);
  await addApplication(page, company);

  const form = whatHappened(page);
  await form.getByRole("radio", { name: "applied" }).click();
  await form.getByLabel("Note").fill("Thirty-first of February");
  // A date input drops a day that doesn't exist, so send it through a text input.
  await form.getByLabel("Date").evaluate((input: HTMLInputElement) => {
    input.type = "text";
    input.value = "2026-02-31";
  });
  await form.getByRole("button", { name: "Log" }).click();
  await expect(form.getByText("Pick a date")).toBeVisible();
  await expect(timelineEntry(page, "Thirty-first of February")).toHaveCount(0);
  await expect(applicationRow(page, company)).toContainText("saved");
});

test("the newest Application is selected when the app opens", async ({ page }, testInfo) => {
  const company = uniqueName("Newest", testInfo);
  await addApplication(page, company);
  await page.goto("/");
  await expect(applicationList(page).getByRole("link").first()).toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("a finished Application leaves the default list and comes back with Show finished", async ({
  page,
}, testInfo) => {
  const finished = uniqueName("Finished", testInfo);
  await addApplication(page, finished);
  const showFinished = page.getByRole("checkbox", { name: /Show finished/ });
  await expect(showFinished).not.toBeChecked();

  await logStageChange(page, "withdrawn", "Took another offer");
  await expect(applicationRow(page, finished)).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: finished })).toBeVisible();

  await showFinished.click();
  await expect(showFinished).toBeChecked();
  await expect(applicationRow(page, finished)).toContainText("withdrawn");

  await showFinished.click();
  await expect(applicationRow(page, finished)).toHaveCount(0);
});

test("search narrows the list by company or vacancy title", async ({ page }, testInfo) => {
  const tag = Math.random().toString(36).slice(2, 8);
  const byCompany = uniqueName(`Zebra${tag}`, testInfo);
  const byTitle = uniqueName("Plain", testInfo);
  await addApplication(page, byCompany);
  await openNewApplicationForm(page);
  await page.getByLabel("Company").fill(byTitle);
  await page.getByLabel("Vacancy title").fill(`Okapi${tag} engineer`);
  await chooseChannel(page, "Referral");
  await page.getByRole("button", { name: "Add Application" }).click();
  await expect(page.getByRole("heading", { level: 1, name: byTitle })).toBeVisible();

  const search = page.getByRole("searchbox", { name: "Search" });
  await search.fill(`zebra${tag}`);
  await expect(applicationRow(page, byCompany)).toBeVisible();
  await expect(applicationRow(page, byTitle)).toHaveCount(0);

  await search.fill(`OKAPI${tag}`);
  await expect(applicationRow(page, byTitle)).toBeVisible();
  await expect(applicationRow(page, byCompany)).toHaveCount(0);

  await search.fill("");
  await expect(applicationRow(page, byCompany)).toBeVisible();
  await expect(applicationRow(page, byTitle)).toBeVisible();
});

const details = (page: Page) => page.getByRole("region", { name: "Details" });

test("details are always editable, survive a reload and keep their required fields", async ({
  page,
}, testInfo) => {
  const company = uniqueName("Editable", testInfo);
  await addApplication(page, company);
  await expect(details(page).getByLabel("Company")).toHaveValue(company);
  await expect(details(page).getByLabel("Vacancy title")).toHaveValue("Developer");
  await expect(details(page).getByRole("combobox", { name: "Channel" })).toContainText("Referral");

  await details(page).getByLabel("Channel detail").fill("Jan at Brunel");
  await details(page).getByLabel("Link").fill("https://example.com/vacancy");
  await details(page).getByLabel("Location").fill("Hybrid, Utrecht");
  await details(page).getByLabel("Notes").fill("Ask about the team size");
  await details(page).getByRole("combobox", { name: "Channel" }).click();
  await page.getByRole("option", { name: "Recruiter" }).click();
  await details(page).getByLabel("Vacancy title").fill("Lead developer");
  await expect(applicationRow(page, company)).toContainText("Lead developer");

  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: company })).toBeVisible();
  await expect(details(page).getByLabel("Company")).toHaveValue(company);
  await expect(details(page).getByLabel("Vacancy title")).toHaveValue("Lead developer");
  await expect(details(page).getByRole("combobox", { name: "Channel" })).toContainText("Recruiter");
  await expect(details(page).getByLabel("Channel detail")).toHaveValue("Jan at Brunel");
  await expect(details(page).getByLabel("Link")).toHaveValue("https://example.com/vacancy");
  await expect(details(page).getByLabel("Location")).toHaveValue("Hybrid, Utrecht");
  await expect(details(page).getByLabel("Notes")).toHaveValue("Ask about the team size");
});

test("details typed one key at a time survive a reload", async ({ page }, testInfo) => {
  const company = uniqueName("Typed", testInfo);
  await addApplication(page, company);

  await details(page).getByLabel("Notes").pressSequentially("Ask about pairing");
  await details(page).getByLabel("Vacancy title").clear();
  await details(page).getByLabel("Vacancy title").pressSequentially("Staff engineer");
  await details(page).getByLabel("Vacancy title").blur();
  await expect(applicationRow(page, company)).toContainText("Staff engineer");

  await page.reload();
  await expect(details(page).getByLabel("Vacancy title")).toHaveValue("Staff engineer");
  await expect(details(page).getByLabel("Notes")).toHaveValue("Ask about pairing");
});

test("an emptied required field is refused and shows the stored value again", async ({
  page,
}, testInfo) => {
  const company = uniqueName("Required", testInfo);
  await addApplication(page, company);

  const companyField = details(page).getByLabel("Company");
  await companyField.fill("");
  await expect(details(page).getByText("Company is required")).toBeVisible();
  await companyField.blur();
  await expect(companyField).toHaveValue(company);

  await page.reload();
  await expect(details(page).getByLabel("Company")).toHaveValue(company);
});

const pdfBytes = Buffer.concat([
  Buffer.from("%PDF-1.7\n"),
  Buffer.from(Array.from({ length: 256 }, (_, byte) => byte)),
  Buffer.from("\n%%EOF\n"),
]);

const attachmentList = (page: Page) => page.getByRole("list", { name: "Attachments" });

async function addAttachment(page: Page, name: string) {
  await page
    .getByLabel("Add PDFs")
    .setInputFiles({ name, mimeType: "application/pdf", buffer: pdfBytes });
  await expect(attachmentList(page).getByRole("link", { name })).toBeVisible();
}

test("an uploaded PDF downloads with identical bytes, a non-PDF is refused and an Attachment can be deleted", async ({
  page,
}, testInfo) => {
  await addApplication(page, uniqueName("Attached", testInfo));
  await expect(page.getByText("No Attachments.")).toBeVisible();

  await addAttachment(page, "Cover letter.pdf");
  const downloading = page.waitForEvent("download");
  await attachmentList(page).getByRole("link", { name: "Cover letter.pdf" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/^Cover[_ ]letter\.pdf$/);
  expect(await readFile(await download.path())).toEqual(pdfBytes);

  const dataTransfer = await page.evaluateHandle(() => {
    const transfer = new DataTransfer();
    transfer.items.add(new File(["just text"], "notes.txt", { type: "text/plain" }));
    return transfer;
  });
  await page.getByText("Drop PDFs here or click to add").dispatchEvent("drop", { dataTransfer });
  await expect(page.getByText("notes.txt is not a PDF")).toBeVisible();
  await expect(attachmentList(page).getByRole("listitem")).toHaveCount(1);

  await attachmentList(page).getByRole("button", { name: "Delete Attachment" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("No Attachments.")).toBeVisible();
});

test("deleting an Application permanently removes it, its Stage changes and its Attachments", async ({
  page,
}, testInfo) => {
  const doomed = uniqueName("Doomed", testInfo);
  await addApplication(page, uniqueName("Survivor", testInfo));
  await addApplication(page, doomed);
  await logStageChange(page, "applied", "Sent it");
  await addAttachment(page, "Resume.pdf");
  const download = await attachmentList(page)
    .getByRole("link", { name: "Resume.pdf" })
    .getAttribute("href");
  const doomedPage = page.url();

  await page.getByRole("button", { name: "Delete Application" }).click();
  const confirm = page.getByRole("alertdialog");
  await expect(confirm).toContainText(doomed);
  await confirm.getByRole("button", { name: "Delete" }).click();

  await expect(applicationRow(page, doomed)).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1, name: doomed })).toHaveCount(0);
  await expect(applicationList(page).getByRole("link").first()).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect((await page.request.get(download ?? "")).status()).toBe(404);
  await page.goto(doomedPage);
  await expect(page.getByRole("heading", { level: 1, name: doomed })).toHaveCount(0);
  await expect(timelineEntry(page, "Sent it")).toHaveCount(0);
});

test("a refused edit clears its error once the stored value is back", async ({
  page,
}, testInfo) => {
  const company = uniqueName("Restored", testInfo);
  await addApplication(page, company);

  const companyField = details(page).getByLabel("Company");
  await companyField.fill("");
  await expect(details(page).getByText("Company is required")).toBeVisible();
  await companyField.blur();
  await expect(companyField).toHaveValue(company);
  await expect(details(page).getByText("Company is required")).toHaveCount(0);
  await expect(companyField).not.toHaveAttribute("aria-invalid", "true");
});

test("a link saved without a scheme opens the vacancy's own site", async ({ page }, testInfo) => {
  await addApplication(page, uniqueName("Linked", testInfo));
  await details(page).getByLabel("Link").fill("www.example.com/job/1");
  await expect(page.getByRole("link", { name: "Open the vacancy" })).toHaveAttribute(
    "href",
    "https://www.example.com/job/1",
  );
});

test("a half-typed What happened? entry survives a timeline change", async ({ page }, testInfo) => {
  await addApplication(page, uniqueName("HalfTyped", testInfo));
  await logStageChange(page, "applied", "Logged by mistake");
  await expect(timelineEntry(page, "Logged by mistake")).toBeVisible();

  const form = whatHappened(page);
  await expect(form.getByRole("radio", { name: "applied" })).toBeChecked();
  await form.getByRole("radio", { name: "interviewing" }).click();
  await form.getByLabel("Note").fill("A long story");
  await timelineEntry(page, "Logged by mistake")
    .getByRole("button", { name: "Delete Stage change" })
    .click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(timelineEntry(page, "Logged by mistake")).toHaveCount(0);

  await expect(form.getByLabel("Note")).toHaveValue("A long story");
  await expect(form.getByRole("radio", { name: "interviewing" })).toBeChecked();
});

test("an untouched What happened? form follows the current Stage", async ({ page }, testInfo) => {
  await addApplication(page, uniqueName("Untouched", testInfo));
  await logStageChange(page, "applied", "Logged by mistake");
  const form = whatHappened(page);
  await expect(form.getByRole("radio", { name: "applied" })).toBeChecked();

  await timelineEntry(page, "Logged by mistake")
    .getByRole("button", { name: "Delete Stage change" })
    .click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(form.getByRole("radio", { name: "saved" })).toBeChecked();
});

test("editing what another tab deleted keeps the page and the typed text", async ({
  page,
  context,
}, testInfo) => {
  const company = uniqueName("TwoTabs", testInfo);
  await addApplication(page, company);
  await logStageChange(page, "applied", "Deleted elsewhere");
  await timelineEntry(page, "Deleted elsewhere")
    .getByRole("button", { name: "Edit Stage change" })
    .click();
  const editing = timeline(page).getByRole("form", { name: "Edit Stage change" });
  await editing.getByLabel("Note").fill("Typed here");

  const other = await context.newPage();
  await other.goto(page.url());
  await timelineEntry(other, "Deleted elsewhere")
    .getByRole("button", { name: "Delete Stage change" })
    .click();
  await other.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(timelineEntry(other, "Deleted elsewhere")).toHaveCount(0);

  await editing.getByRole("button", { name: "Save" }).click();
  await expect(editing.getByText("This Stage change was deleted")).toBeVisible();
  await expect(editing.getByLabel("Note")).toHaveValue("Typed here");

  await other.getByRole("button", { name: "Delete Application" }).click();
  await other.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await expect(other.getByRole("heading", { level: 1, name: company })).toHaveCount(0);

  await details(page).getByLabel("Notes").fill("Still here");
  await expect(details(page).getByText("This Application was deleted")).toBeVisible();
  await expect(details(page).getByLabel("Notes")).toHaveValue("Still here");
  await whatHappened(page).getByLabel("Note").fill("Also here");
  await whatHappened(page).getByRole("button", { name: "Log" }).click();
  await expect(whatHappened(page).getByText("This Application was deleted")).toBeVisible();
  await expect(whatHappened(page).getByLabel("Note")).toHaveValue("Also here");
});

const megabytes = (count: number) => Buffer.concat([pdfBytes, Buffer.alloc(count * 1024 * 1024)]);
const slowUpload = { timeout: 15_000 };
const pdfFile = (name: string, buffer: Buffer) => ({ name, mimeType: "application/pdf", buffer });

test("PDFs over 25 MB together are added, a single one over 25 MB is refused", async ({
  page,
}, testInfo) => {
  await addApplication(page, uniqueName("Large", testInfo));
  await page
    .getByLabel("Add PDFs")
    .setInputFiles([pdfFile("first.pdf", megabytes(15)), pdfFile("second.pdf", megabytes(15))]);
  await expect(attachmentList(page).getByRole("link", { name: "first.pdf" })).toBeVisible(
    slowUpload,
  );
  await expect(attachmentList(page).getByRole("link", { name: "second.pdf" })).toBeVisible(
    slowUpload,
  );

  await page.getByLabel("Add PDFs").setInputFiles(pdfFile("huge.pdf", megabytes(25)));
  await expect(page.getByText("huge.pdf is larger than 25 MB")).toBeVisible();
  await expect(attachmentList(page).getByRole("listitem")).toHaveCount(2);
});

test("a PDF with bytes before its header is added", async ({ page }, testInfo) => {
  await addApplication(page, uniqueName("Marked", testInfo));
  await page
    .getByLabel("Add PDFs")
    .setInputFiles(pdfFile("marked.pdf", Buffer.concat([Buffer.from("\ufeff\n"), pdfBytes])));
  await expect(attachmentList(page).getByRole("link", { name: "marked.pdf" })).toBeVisible();
});

test("the drop zone still catches drops while an upload is running", async ({ page }, testInfo) => {
  await addApplication(page, uniqueName("Busy", testInfo));
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/*", async (route) => {
    if (route.request().method() === "POST") await held;
    await route.continue();
  });
  await page.getByLabel("Add PDFs").setInputFiles(pdfFile("slow.pdf", pdfBytes));
  await expect(page.getByLabel("Add PDFs")).toBeDisabled();

  const zone = page.getByText("Drop PDFs here or click to add");
  await zone.scrollIntoViewIfNeeded();
  const caught = await zone.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    const target = document.elementFromPoint(x + width / 2, y + height / 2);
    const drop = new DragEvent("drop", {
      bubbles: true,
      cancelable: true,
      dataTransfer: new DataTransfer(),
    });
    target?.dispatchEvent(drop);
    return drop.defaultPrevented;
  });
  expect(caught).toBe(true);

  release();
  await expect(attachmentList(page).getByRole("link", { name: "slow.pdf" })).toBeVisible();
});
