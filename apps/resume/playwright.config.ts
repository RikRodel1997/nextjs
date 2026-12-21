import { definePlaywrightConfig } from "@repo/playwright-config";

export default definePlaywrightConfig({ port: 3000, command: "yarn dev" });
