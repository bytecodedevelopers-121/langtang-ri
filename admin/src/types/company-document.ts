export type CompanyDocumentType = "DOCUMENT" | "AWARD";

export const COMPANY_DOCUMENT_TYPES: { value: CompanyDocumentType; label: string }[] = [
  { value: "DOCUMENT", label: "Certificates & Documents" },
  { value: "AWARD", label: "Awards" },
];

/** Reads the `?type=` in the address, so the list, form and back links stay on the same tab. */
export const parseCompanyDocumentType = (value: string | null): CompanyDocumentType => (value === "AWARD" ? "AWARD" : "DOCUMENT");

export interface CompanyDocument {
  id: string;
  type: CompanyDocumentType;
  title: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CompanyDocumentFormValues {
  type: CompanyDocumentType;
  title: string;
  imageUrl: string;
  isActive?: boolean;
}
