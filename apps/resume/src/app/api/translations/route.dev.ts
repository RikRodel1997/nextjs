import { writeFile } from "node:fs/promises";
import path from "node:path";
import { isTranslationBundle, isTranslationLanguage } from "@/edit-mode/translationBundle";

export async function POST(request: Request) {
  const { language, bundle } = (await request.json()) as { language?: unknown; bundle?: unknown };

  if (!isTranslationLanguage(language)) {
    return Response.json({ error: `Unknown language: ${String(language)}` }, { status: 400 });
  }
  if (!isTranslationBundle(bundle)) {
    return Response.json({ error: "bundle must be a JSON object" }, { status: 400 });
  }

  const file = path.join(process.cwd(), "public", "locales", language, "translation.json");
  await writeFile(file, `${JSON.stringify(bundle, null, 2)}\n`, "utf8");

  return Response.json({ saved: language });
}
