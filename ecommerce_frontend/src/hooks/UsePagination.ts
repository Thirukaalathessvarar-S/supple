import { useState } from 'react';

// the page math for a list of total rows , the page is clamped when the list shrinks (a delete can empty the last page)
// the caller cuts its own rows with list.slice(start , start + pageSize)
export default function usePagination(total: number, pageSize: number) {
  const [page, setPage] = useState<number>(1);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;

  return { currentPage, totalPages, start, setPage };
}
