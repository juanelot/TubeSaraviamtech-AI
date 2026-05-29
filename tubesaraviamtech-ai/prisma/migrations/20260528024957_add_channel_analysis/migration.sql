-- CreateTable
CREATE TABLE "channel_analyses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "channel_analyses_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "channel_analyses_userId_idx" ON "channel_analyses"("userId");

-- CreateIndex
CREATE INDEX "channel_analyses_channelId_userId_idx" ON "channel_analyses"("channelId", "userId");
