import type { NextConfig } from "next";
import { maxAttachmentMegabytes } from "./src/lib/attachment-limit";

const nextConfig: NextConfig = {
  // The Playwright server needs its own dist dir: next dev locks it, and the dev server may be running.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  // One Attachment of maxAttachmentMegabytes per request, plus the multipart overhead.
  experimental: { serverActions: { bodySizeLimit: `${maxAttachmentMegabytes + 1}mb` } },
};

export default nextConfig;
