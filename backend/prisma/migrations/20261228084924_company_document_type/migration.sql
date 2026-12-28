-- CreateEnum
CREATE TYPE "CompanyDocumentType" AS ENUM ('DOCUMENT', 'AWARD');

-- AlterTable
ALTER TABLE "company_documents" ADD COLUMN     "type" "CompanyDocumentType" NOT NULL DEFAULT 'DOCUMENT';
