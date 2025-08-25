import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPost } from '../api/client';

export function useBooks(page: number, limit: number) {
  return useQuery({
    queryKey: ['books', page, limit],
    queryFn: () => apiGet<{ items: any[]; page: number; limit: number; total: number }>(`/api/books?page=${page}&limit=${limit}`),
  });
}

export function useCheckout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { bookId: string; userId: string }) => apiPost('/api/checkout', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['books'] }),
  });
}

export function useReturn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { bookId: string }) => apiPost('/api/return', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['books'] }),
  });
}


