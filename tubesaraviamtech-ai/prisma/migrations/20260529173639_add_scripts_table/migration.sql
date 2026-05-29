-- CreateTable
CREATE TABLE "scripts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "topic" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "sourceVideoTitle" TEXT,
    "sourceVideoThumb" TEXT,
    "duration" TEXT NOT NULL DEFAULT 'MEDIUM',
    "content" TEXT NOT NULL,
    "wordCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "scripts_createdAt_idx" ON "scripts"("createdAt");
