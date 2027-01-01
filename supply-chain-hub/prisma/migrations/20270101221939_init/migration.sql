-- Trigram search needs this before the SearchDoc indexes.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- CreateEnum
CREATE TYPE "ItemKind" AS ENUM ('TERM', 'KPI', 'PROCESS', 'METHOD', 'COMPARISON', 'COURSE');

-- CreateEnum
CREATE TYPE "PublishState" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "Verification" AS ENUM ('DRAFT', 'SOURCE_PENDING', 'VERIFIED');

-- CreateEnum
CREATE TYPE "RelationType" AS ENUM ('RELATED_TO', 'PART_OF', 'USED_IN', 'MEASURED_BY', 'DEPENDS_ON', 'SIMILAR_TO', 'OPPOSITE_OF', 'PROCESS_STEP', 'EQUIPMENT_USED_IN', 'CONFUSED_WITH');

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameTr" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "descriptionTr" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subcategory" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameTr" TEXT NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "Subcategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KnowledgeItem" (
    "id" TEXT NOT NULL,
    "kind" "ItemKind" NOT NULL,
    "slug" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameTr" TEXT NOT NULL,
    "abbreviation" TEXT,
    "categoryId" TEXT NOT NULL,
    "subcategoryId" TEXT,
    "definitionEn" TEXT NOT NULL,
    "definitionTr" TEXT NOT NULL,
    "synonyms" TEXT[],
    "industries" TEXT[],
    "publishState" "PublishState" NOT NULL DEFAULT 'DRAFT',
    "verification" "Verification" NOT NULL DEFAULT 'SOURCE_PENDING',
    "verificationNote" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "editedInAdmin" BOOLEAN NOT NULL DEFAULT false,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KnowledgeItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TermDetail" (
    "itemId" TEXT NOT NULL,
    "operation" JSONB,
    "principle" JSONB,
    "purpose" JSONB,
    "example" JSONB,
    "pros" JSONB,
    "cons" JSONB,
    "sentence" JSONB,

    CONSTRAINT "TermDetail_pkey" PRIMARY KEY ("itemId")
);

-- CreateTable
CREATE TABLE "EquipmentDetail" (
    "itemId" TEXT NOT NULL,
    "group" TEXT NOT NULL,
    "drawing" TEXT NOT NULL,
    "safety" JSONB NOT NULL,
    "specs" JSONB NOT NULL,

    CONSTRAINT "EquipmentDetail_pkey" PRIMARY KEY ("itemId")
);

-- CreateTable
CREATE TABLE "KpiDetail" (
    "itemId" TEXT NOT NULL,
    "group" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "direction" TEXT NOT NULL,
    "expression" TEXT NOT NULL,
    "variables" JSONB NOT NULL,
    "constraints" JSONB NOT NULL,
    "target" DOUBLE PRECISION,
    "reading" JSONB NOT NULL,
    "improve" JSONB NOT NULL,

    CONSTRAINT "KpiDetail_pkey" PRIMARY KEY ("itemId")
);

-- CreateTable
CREATE TABLE "ProcessDetail" (
    "itemId" TEXT NOT NULL,
    "owner" JSONB NOT NULL,
    "inputs" JSONB NOT NULL,
    "outputs" JSONB NOT NULL,
    "steps" JSONB NOT NULL,
    "systems" JSONB NOT NULL,
    "controls" JSONB NOT NULL,
    "risks" JSONB NOT NULL,
    "opportunities" JSONB NOT NULL,
    "scenario" JSONB NOT NULL,

    CONSTRAINT "ProcessDetail_pkey" PRIMARY KEY ("itemId")
);

-- CreateTable
CREATE TABLE "MethodDetail" (
    "itemId" TEXT NOT NULL,
    "history" JSONB NOT NULL,
    "purpose" JSONB NOT NULL,
    "principles" JSONB NOT NULL,
    "steps" JSONB NOT NULL,
    "scenario" JSONB NOT NULL,
    "pros" JSONB NOT NULL,
    "limits" JSONB NOT NULL,
    "tools" JSONB NOT NULL,
    "outcomes" JSONB NOT NULL,

    CONSTRAINT "MethodDetail_pkey" PRIMARY KEY ("itemId")
);

-- CreateTable
CREATE TABLE "ComparisonDetail" (
    "itemId" TEXT NOT NULL,
    "leftId" TEXT NOT NULL,
    "rightId" TEXT NOT NULL,
    "rows" JSONB NOT NULL,
    "example" JSONB NOT NULL,
    "guidance" JSONB NOT NULL,

    CONSTRAINT "ComparisonDetail_pkey" PRIMARY KEY ("itemId")
);

-- CreateTable
CREATE TABLE "CourseDetail" (
    "itemId" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "minutes" INTEGER NOT NULL,
    "lessons" JSONB NOT NULL,
    "cards" JSONB NOT NULL,
    "quiz" JSONB NOT NULL,

    CONSTRAINT "CourseDetail_pkey" PRIMARY KEY ("itemId")
);

-- CreateTable
CREATE TABLE "Relation" (
    "id" TEXT NOT NULL,
    "fromId" TEXT NOT NULL,
    "toId" TEXT NOT NULL,
    "type" "RelationType" NOT NULL,

    CONSTRAINT "Relation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Source" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "publisher" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "published" TEXT,
    "kind" TEXT NOT NULL,
    "supportsEn" TEXT NOT NULL,
    "supportsTr" TEXT NOT NULL,

    CONSTRAINT "Source_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Citation" (
    "itemId" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,

    CONSTRAINT "Citation_pkey" PRIMARY KEY ("itemId","sourceId")
);

-- CreateTable
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameTr" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "aboutEn" TEXT NOT NULL,
    "aboutTr" TEXT NOT NULL,
    "frameworks" JSONB NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AbbreviationSense" (
    "id" TEXT NOT NULL,
    "abbr" TEXT NOT NULL,
    "expansionEn" TEXT NOT NULL,
    "expansionTr" TEXT NOT NULL,
    "sectorEn" TEXT NOT NULL,
    "sectorTr" TEXT NOT NULL,
    "termSlug" TEXT,

    CONSTRAINT "AbbreviationSense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ItemVersion" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "snapshot" JSONB NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ItemVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SearchDoc" (
    "itemId" TEXT NOT NULL,
    "abbr" TEXT NOT NULL,
    "names" TEXT NOT NULL,
    "keywords" TEXT NOT NULL,
    "body" TEXT NOT NULL,

    CONSTRAINT "SearchDoc_pkey" PRIMARY KEY ("itemId")
);

-- CreateTable
CREATE TABLE "SearchCount" (
    "query" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "lastSeen" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SearchCount_pkey" PRIMARY KEY ("query")
);

-- CreateTable
CREATE TABLE "LoginAttempt" (
    "id" TEXT NOT NULL,
    "ip" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LoginAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Subcategory_categoryId_idx" ON "Subcategory"("categoryId");

-- CreateIndex
CREATE UNIQUE INDEX "KnowledgeItem_slug_key" ON "KnowledgeItem"("slug");

-- CreateIndex
CREATE INDEX "KnowledgeItem_categoryId_kind_publishState_idx" ON "KnowledgeItem"("categoryId", "kind", "publishState");

-- CreateIndex
CREATE INDEX "KnowledgeItem_subcategoryId_idx" ON "KnowledgeItem"("subcategoryId");

-- CreateIndex
CREATE INDEX "KnowledgeItem_kind_publishState_nameEn_idx" ON "KnowledgeItem"("kind", "publishState", "nameEn");

-- CreateIndex
CREATE INDEX "KnowledgeItem_updatedAt_idx" ON "KnowledgeItem"("updatedAt");

-- CreateIndex
CREATE INDEX "EquipmentDetail_group_idx" ON "EquipmentDetail"("group");

-- CreateIndex
CREATE INDEX "KpiDetail_group_idx" ON "KpiDetail"("group");

-- CreateIndex
CREATE INDEX "ComparisonDetail_leftId_idx" ON "ComparisonDetail"("leftId");

-- CreateIndex
CREATE INDEX "ComparisonDetail_rightId_idx" ON "ComparisonDetail"("rightId");

-- CreateIndex
CREATE INDEX "Relation_toId_idx" ON "Relation"("toId");

-- CreateIndex
CREATE UNIQUE INDEX "Relation_fromId_toId_type_key" ON "Relation"("fromId", "toId", "type");

-- CreateIndex
CREATE INDEX "Citation_sourceId_idx" ON "Citation"("sourceId");

-- CreateIndex
CREATE UNIQUE INDEX "AbbreviationSense_abbr_expansionEn_key" ON "AbbreviationSense"("abbr", "expansionEn");

-- CreateIndex
CREATE UNIQUE INDEX "ItemVersion_itemId_version_key" ON "ItemVersion"("itemId", "version");

-- CreateIndex
CREATE INDEX "SearchDoc_abbr_idx" ON "SearchDoc"("abbr");

-- CreateIndex
CREATE INDEX "SearchDoc_names_idx" ON "SearchDoc" USING GIN ("names" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "SearchDoc_keywords_idx" ON "SearchDoc" USING GIN ("keywords" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "LoginAttempt_ip_createdAt_idx" ON "LoginAttempt"("ip", "createdAt");

-- AddForeignKey
ALTER TABLE "Subcategory" ADD CONSTRAINT "Subcategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KnowledgeItem" ADD CONSTRAINT "KnowledgeItem_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KnowledgeItem" ADD CONSTRAINT "KnowledgeItem_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES "Subcategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TermDetail" ADD CONSTRAINT "TermDetail_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "KnowledgeItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentDetail" ADD CONSTRAINT "EquipmentDetail_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "KnowledgeItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KpiDetail" ADD CONSTRAINT "KpiDetail_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "KnowledgeItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProcessDetail" ADD CONSTRAINT "ProcessDetail_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "KnowledgeItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MethodDetail" ADD CONSTRAINT "MethodDetail_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "KnowledgeItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComparisonDetail" ADD CONSTRAINT "ComparisonDetail_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "KnowledgeItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComparisonDetail" ADD CONSTRAINT "ComparisonDetail_leftId_fkey" FOREIGN KEY ("leftId") REFERENCES "KnowledgeItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComparisonDetail" ADD CONSTRAINT "ComparisonDetail_rightId_fkey" FOREIGN KEY ("rightId") REFERENCES "KnowledgeItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CourseDetail" ADD CONSTRAINT "CourseDetail_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "KnowledgeItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Relation" ADD CONSTRAINT "Relation_fromId_fkey" FOREIGN KEY ("fromId") REFERENCES "KnowledgeItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Relation" ADD CONSTRAINT "Relation_toId_fkey" FOREIGN KEY ("toId") REFERENCES "KnowledgeItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Citation" ADD CONSTRAINT "Citation_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "KnowledgeItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Citation" ADD CONSTRAINT "Citation_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItemVersion" ADD CONSTRAINT "ItemVersion_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "KnowledgeItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SearchDoc" ADD CONSTRAINT "SearchDoc_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "KnowledgeItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Full-text search over descriptions.
CREATE INDEX "SearchDoc_body_fts" ON "SearchDoc" USING gin (to_tsvector('simple', "body"));

-- A verified item must say when it was verified.
ALTER TABLE "KnowledgeItem" ADD CONSTRAINT "verified_has_date"
  CHECK ("verification" <> 'VERIFIED' OR "verifiedAt" IS NOT NULL);
