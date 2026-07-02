import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  Category,
  CreateOrderDto,
  CreateTicketDto,
  Order,
  Paginated,
  Product,
  Ticket,
  UpdateProfileDto,
  User,
} from '@ecommerce-tg-bot/shared';
import { api } from './api';
import { setStoredUser } from './auth';

/** Current customer profile (notifications, wallet, etc.). */
export function useMe() {
  return useQuery({ queryKey: ['me'], queryFn: () => api<User>('/auth/me') });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateProfileDto) => api<User>('/auth/me', { method: 'PATCH', body: JSON.stringify(dto) }),
    onSuccess: (u) => {
      qc.setQueryData(['me'], u);
      setStoredUser(u);
    },
  });
}

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: () => api<Category[]>('/categories') });
}

export function useProducts(params: { category?: string; search?: string } = {}) {
  const qs = new URLSearchParams();
  if (params.category) qs.set('category', params.category);
  if (params.search) qs.set('search', params.search);
  qs.set('pageSize', '50');
  return useQuery({
    queryKey: ['products', params.category ?? '', params.search ?? ''],
    queryFn: () => api<Paginated<Product>>(`/products?${qs.toString()}`),
  });
}

export function useProduct(slug: string | undefined) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: () => api<Product>(`/products/${slug}`),
    enabled: !!slug,
  });
}

export function useMyOrders() {
  return useQuery({ queryKey: ['orders'], queryFn: () => api<Order[]>('/orders/mine') });
}

export function useOrder(id: string | undefined) {
  return useQuery({
    queryKey: ['order', id],
    queryFn: () => api<Order>(`/orders/${id}`),
    enabled: !!id,
  });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateOrderDto) =>
      api<Order>('/orders', { method: 'POST', body: JSON.stringify(dto) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });
}

export function useMyTickets() {
  return useQuery({ queryKey: ['tickets'], queryFn: () => api<Ticket[]>('/tickets/mine') });
}

export function useCreateTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateTicketDto) =>
      api<Ticket>('/tickets', { method: 'POST', body: JSON.stringify(dto) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tickets'] }),
  });
}

export function useReplyTicket() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, message }: { id: string; message: string }) =>
      api<Ticket>(`/tickets/${id}/reply`, { method: 'POST', body: JSON.stringify({ message }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tickets'] }),
  });
}

/** Verify returns the delivered Order (200) or a still-pending status (202). */
export type VerifyResult = Order | { status: string; reason?: string };

export function useVerifyPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (orderId: string) =>
      api<VerifyResult>(`/orders/${orderId}/verify-payment`, { method: 'POST' }),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: ['orders'] });
      if ('id' in result) qc.invalidateQueries({ queryKey: ['order', result.id] });
    },
  });
}
