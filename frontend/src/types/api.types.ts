export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data?: T[];
  items?: T[];
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  message?: string;
  error?: string;
  statusCode?: number;
}
