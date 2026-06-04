const BASE_URL = "http://127.0.0.1:8000/api";

export const useListCars = () => ({ data: [], isLoading: false });
export const useCreateCar = () => ({ mutate: async (data: any) => {} });
export const useDeleteCar = () => ({ mutate: async (id: any) => {} });
export const useUpdateCar = () => ({ mutate: async (id: any, data: any) => {} });
export const useListReservations = () => ({ data: [], isLoading: false });
export const useUpdateReservationStatus = () => ({ mutate: async (id: any, status: any) => {} });
export const useGetReservationStats = () => ({ data: null });