import { definePlaywrightConfig } from "@repo/playwright-config";

export default definePlaywrightConfig({
  port: 3002,
  command:
    "node -e \"const fs=require('fs');fs.mkdirSync('data',{recursive:true});fs.rmSync('data/test.db',{force:true});fs.rmSync('data/test-backups',{recursive:true,force:true})\" && yarn prisma db push && yarn next dev -H 127.0.0.1 -p 3002",
  env: {
    DATABASE_URL: "file:./data/test.db",
    NEXT_DIST_DIR: ".next-test",
    BACKUP_DIR: "data/test-backups",
  },
});
