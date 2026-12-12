export interface PaginationProps {
  first: number;
  last: number;
  total: number;
  page: number;
  pageCount: number;
  pageSize: number;
  pageSizes: number[];
  onPage: (page: number) => void;
  onPageSize: (pageSize: number) => void;
}
