/** Mirrors backend/src/common/dto. Keep the two in step. */
export interface ApiEnvelope<T> {
  status: "success" | "error";
  statusCode: number;
  message: string;
  data: T | null;
  requestId?: string;
}

export interface Paginated<T> {
  items: T[];
  meta: { currentPage: number; perPage: number; total: number; totalPages: number };
}
