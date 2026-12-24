ALTER TABLE "ViewDailyAggregate" ADD COLUMN "clickCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Lead" ADD COLUMN "widgetId" TEXT;
CREATE INDEX "Lead_workspaceId_widgetId_createdAt_idx" ON "Lead"("workspaceId", "widgetId", "createdAt");
