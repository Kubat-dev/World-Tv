ALTER TABLE "KnowledgeItem" ADD COLUMN "views" INTEGER NOT NULL DEFAULT 0;
CREATE INDEX "KnowledgeItem_kind_createdAt_idx" ON "KnowledgeItem"("kind", "createdAt");
CREATE INDEX "KnowledgeItem_kind_views_idx" ON "KnowledgeItem"("kind", "views");
