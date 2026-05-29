-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_channel_analyses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "channelUrl" TEXT NOT NULL,
    "channelId" TEXT NOT NULL,
    "channelName" TEXT NOT NULL,
    "channelImage" TEXT,
    "channelHandle" TEXT,
    "subscriberCount" INTEGER NOT NULL,
    "totalVideos" INTEGER NOT NULL,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "reportData" TEXT NOT NULL,
    "aiInsights" TEXT NOT NULL DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_channel_analyses" ("aiInsights", "channelHandle", "channelId", "channelImage", "channelName", "channelUrl", "createdAt", "id", "reportData", "subscriberCount", "totalVideos", "userId", "viewCount") SELECT "aiInsights", "channelHandle", "channelId", "channelImage", "channelName", "channelUrl", "createdAt", "id", "reportData", "subscriberCount", "totalVideos", "userId", "viewCount" FROM "channel_analyses";
DROP TABLE "channel_analyses";
ALTER TABLE "new_channel_analyses" RENAME TO "channel_analyses";
CREATE INDEX "channel_analyses_userId_idx" ON "channel_analyses"("userId");
CREATE INDEX "channel_analyses_channelId_idx" ON "channel_analyses"("channelId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
