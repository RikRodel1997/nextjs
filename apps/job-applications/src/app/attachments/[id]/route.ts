import { prisma } from "../../../lib/prisma";

function contentDisposition(fileName: string) {
  const fallback = fileName.replace(/[^\x20-\x7e]|["\\]/g, "_");
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const attachment = await prisma.attachment.findUnique({ where: { id } });
  if (!attachment) return new Response("Attachment not found", { status: 404 });
  return new Response(attachment.content, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": contentDisposition(attachment.fileName),
    },
  });
}
