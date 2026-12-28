import type { CompanyDocument } from "../types/company-document.types";

export const sampleAwards: CompanyDocument[] = [1, 2, 3, 4, 5].map((number) => ({
  id: `sample-award-${number}`,
  title: `Letter of Appreciation ${number} (sample)`,
  imageUrl: "/images/company-documents/sample-award.svg",
}));

/** A drawn placeholder: never put a real certificate in the code. Real ones are uploaded in the admin. */
export const sampleDocuments: CompanyDocument[] = [
  "Company Registration",
  "Tourism Licence",
  "Tax Registration",
  "TAAN Membership",
  "NMA Membership",
  "Nepal Tourism Board",
  "Foreign Exchange Permit",
  "Local Business Permit",
].map((title, index) => ({
  id: `sample-${index + 1}`,
  title: `${title} (sample)`,
  imageUrl: "/images/company-documents/sample-document.svg",
}));
