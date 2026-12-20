export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { takeSnapshot } = await import("./lib/snapshots");
  await takeSnapshot().catch((error) => console.error("Startup snapshot failed:", error));
}
