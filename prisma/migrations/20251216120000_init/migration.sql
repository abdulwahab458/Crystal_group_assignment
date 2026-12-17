-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('MANAGER', 'EMPLOYEE');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "department" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reviews" (
    "id" UUID NOT NULL,
    "employeeId" UUID NOT NULL,
    "managerId" UUID NOT NULL,
    "reviewMonth" DATE NOT NULL,
    "outputQuality" INTEGER NOT NULL,
    "attendance" INTEGER NOT NULL,
    "teamwork" INTEGER NOT NULL,
    "comment" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "output_quality_range" CHECK ("outputQuality" >= 1 AND "outputQuality" <= 5),
    CONSTRAINT "attendance_range" CHECK ("attendance" >= 1 AND "attendance" <= 5),
    CONSTRAINT "teamwork_range" CHECK ("teamwork" >= 1 AND "teamwork" <= 5)
);

-- CreateTable
CREATE TABLE "ai_review_analyses" (
    "id" UUID NOT NULL,
    "reviewId" UUID NOT NULL,
    "originalComment" TEXT NOT NULL,
    "suggestedComment" TEXT NOT NULL,
    "qualityScore" INTEGER NOT NULL,
    "isSpecific" BOOLEAN NOT NULL,
    "hasActionableFeedback" BOOLEAN NOT NULL,
    "mismatchDetected" BOOLEAN NOT NULL,
    "issues" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_review_analyses_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "quality_score_range" CHECK ("qualityScore" >= 0 AND "qualityScore" <= 100)
);

-- CreateTable
CREATE TABLE "growth_summaries" (
    "id" UUID NOT NULL,
    "employeeId" UUID NOT NULL,
    "summary" JSONB NOT NULL,
    "reviewCount" INTEGER NOT NULL,
    "latestReviewId" UUID NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "growth_summaries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "users_department_idx" ON "users"("department");

-- CreateIndex
CREATE INDEX "reviews_employeeId_idx" ON "reviews"("employeeId");

-- CreateIndex
CREATE INDEX "reviews_managerId_idx" ON "reviews"("managerId");

-- CreateIndex
CREATE INDEX "reviews_reviewMonth_idx" ON "reviews"("reviewMonth");

-- CreateIndex
CREATE UNIQUE INDEX "reviews_employeeId_reviewMonth_key" ON "reviews"("employeeId", "reviewMonth");

-- CreateIndex
CREATE UNIQUE INDEX "ai_review_analyses_reviewId_key" ON "ai_review_analyses"("reviewId");

-- CreateIndex
CREATE INDEX "growth_summaries_employeeId_idx" ON "growth_summaries"("employeeId");

-- CreateIndex
CREATE INDEX "growth_summaries_latestReviewId_idx" ON "growth_summaries"("latestReviewId");

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_review_analyses" ADD CONSTRAINT "ai_review_analyses_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "reviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "growth_summaries" ADD CONSTRAINT "growth_summaries_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
