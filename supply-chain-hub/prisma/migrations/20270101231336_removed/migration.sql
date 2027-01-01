-- CreateTable
CREATE TABLE "Removed" (
    "key" TEXT NOT NULL,
    "removedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Removed_pkey" PRIMARY KEY ("key")
);
