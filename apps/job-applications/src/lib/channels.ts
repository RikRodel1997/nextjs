import type { Channel } from "../../generated/prisma/enums";

export const channelLabels: Record<Channel, string> = {
  company_website: "Company website",
  job_board: "Job board",
  recruiter: "Recruiter",
  referral: "Referral",
  open_application: "Open application",
};
