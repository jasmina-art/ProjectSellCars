/**
 * api-client.ts
 * Local replacement for the missing @workspace/api-client-react package.
 * Provides typed fetch helpers + React Query hooks for the Django REST backend.
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Car {
  id: number;
  make: string;
  model: string;
  year: number;
  pricePerDay: number;
  fuelType: string;
  acceleration: string;
  seats: number;
  transmission: string;
  available: boolean;
  imageUrl: string;
  description: string;
  featured: boolean;
}

export interface CarStats {
  total: number;
  available: number;
  unavailable: number;
  fuelBreakdown: Record<string, number>;
}

export interface Reservation {
  id: number;
  carId: number;
  car?: Car;
  userEmail?: string;
  fullName: string;
  phone: string;
  startDate: string;
  endDate: string;
  paymentMethod: string;
  deliveryAddress?: string;
  deliveryLat?: number;
  deliveryLng?: number;
  status: "pending" | "approved" | "rejected" | "delivering";
  createdAt: string;
}

export interface ReservationStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  delivering: number;
}

// ---------------------------------------------------------------------------
// Raw fetch helpers
// ---------------------------------------------------------------------------

async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  // 204 No Content
  if (res.status === 204) return undefined as unknown as T;
  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Query key factories (exported so consumers can invalidate)
// ---------------------------------------------------------------------------

export const getListCarsQueryKey = (params?: object) =>
  params ? ["cars", params] : ["cars"];

export const getListFeaturedCarsQueryKey = () => ["cars", "featured"];

export const getCarStatsQueryKey = () => ["cars", "stats"];

export const getGetCarQueryKey = (id: number) => ["cars", id];

export const getListReservationsQueryKey = (params?: object) =>
  params ? ["reservations", params] : ["reservations"];

export const getGetReservationQueryKey = (id: number) => ["reservations", id];

export const getGetReservationStatsQueryKey = () => ["reservations", "stats"];

// ---------------------------------------------------------------------------
// Car hooks
// ---------------------------------------------------------------------------

export function useListCars(
  params?: { fuelType?: string; maxPrice?: number; minPrice?: number },
  options?: { query?: Partial<UseQueryOptions<Car[]>> }
) {
  const search = new URLSearchParams();
  if (params?.fuelType) search.set("fuelType", params.fuelType);
  if (params?.maxPrice != null) search.set("maxPrice", String(params.maxPrice));
  if (params?.minPrice != null) search.set("minPrice", String(params.minPrice));
  const qs = search.toString();

  return useQuery<Car[]>({
    queryKey: getListCarsQueryKey(params),
    queryFn: () => apiFetch<Car[]>(`/api/cars${qs ? `?${qs}` : ""}`),
    ...options?.query,
  });
}

export function useListFeaturedCars(
  options?: { query?: Partial<UseQueryOptions<Car[]>> }
) {
  return useQuery<Car[]>({
    queryKey: getListFeaturedCarsQueryKey(),
    queryFn: () => apiFetch<Car[]>("/api/cars/featured"),
    ...options?.query,
  });
}

export function useGetCarStats(
  options?: { query?: Partial<UseQueryOptions<CarStats>> }
) {
  return useQuery<CarStats>({
    queryKey: getCarStatsQueryKey(),
    queryFn: () => apiFetch<CarStats>("/api/cars/stats"),
    ...options?.query,
  });
}

export function useGetCar(
  id: number,
  options?: { query?: Partial<UseQueryOptions<Car>> }
) {
  return useQuery<Car>({
    queryKey: getGetCarQueryKey(id),
    queryFn: () => apiFetch<Car>(`/api/cars/${id}`),
    enabled: !!id,
    ...options?.query,
  });
}

export function useCreateCar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ data }: { data: Omit<Car, "id"> }) =>
      apiFetch<Car>("/api/cars", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cars"] }),
  });
}

export function useUpdateCar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Car> }) =>
      apiFetch<Car>(`/api/cars/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cars"] }),
  });
}

export function useDeleteCar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: number }) =>
      apiFetch<void>(`/api/cars/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cars"] }),
  });
}

// ---------------------------------------------------------------------------
// Reservation hooks
// ---------------------------------------------------------------------------

export function useListReservations(
  params?: { status?: string; userEmail?: string },
  options?: { query?: Partial<UseQueryOptions<Reservation[]>> }
) {
  const search = new URLSearchParams();
  if (params?.status) search.set("status", params.status);
  if (params?.userEmail) search.set("userEmail", params.userEmail);
  const qs = search.toString();

  return useQuery<Reservation[]>({
    queryKey: getListReservationsQueryKey(params),
    queryFn: () =>
      apiFetch<Reservation[]>(`/api/reservations${qs ? `?${qs}` : ""}`),
    ...options?.query,
  });
}

export function useGetReservation(
  id: number,
  options?: { query?: Partial<UseQueryOptions<Reservation>> }
) {
  return useQuery<Reservation>({
    queryKey: getGetReservationQueryKey(id),
    queryFn: () => apiFetch<Reservation>(`/api/reservations/${id}`),
    enabled: !!id,
    ...options?.query,
  });
}

export function useGetReservationStats(
  options?: { query?: Partial<UseQueryOptions<ReservationStats>> }
) {
  return useQuery<ReservationStats>({
    queryKey: getGetReservationStatsQueryKey(),
    queryFn: () => apiFetch<ReservationStats>("/api/reservations/stats"),
    ...options?.query,
  });
}

export function useCreateReservation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ data }: { data: Omit<Reservation, "id" | "status" | "createdAt" | "car"> }) =>
      apiFetch<Reservation>("/api/reservations", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reservations"] }),
  });
}

export function useUpdateReservationStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: { status: string } }) =>
      apiFetch<Reservation>(`/api/reservations/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reservations"] }),
  });
}
