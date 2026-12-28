import { keepPreviousData, useQuery, useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { useSafeMutation } from "@/hooks/useSafeMutation";
import api from "@/lib/axios";
import type { ApiResponse, PaginatedResponse } from "@/types/api.types";

/** Below, `T` is one row in the list, `V` what its form sends, and `D` one record on its own, when that has more in it. */
export interface WithId {
  id: string;
}

export interface ListParams {
  page?: number;
  perPage?: number;
  search?: string;
  isActive?: boolean;
  /** Only for lists with a trash. */
  includeTrashed?: boolean;
  /** Filters of one list, such as `destinationId`. */
  [filter: string]: string | number | boolean | undefined;
}

const LARGEST_PAGE = 100;

export interface ResourceService<T extends WithId, V, D = T> {
  getAll: (params?: ListParams) => Promise<ApiResponse<PaginatedResponse<T>>>;
  /** Every page of the list, for putting it in order. */
  getEverything: (params?: ListParams) => Promise<T[]>;
  getById: (id: string) => Promise<ApiResponse<D>>;
  create: (data: V) => Promise<ApiResponse<T>>;
  update: (id: string, data: Partial<V>) => Promise<ApiResponse<T>>;
  setActive: (id: string, isActive: boolean) => Promise<ApiResponse<T>>;
  remove: (id: string) => Promise<ApiResponse<null>>;
  /** Not every module has an order, or a trash. */
  reorder: (ids: string[]) => Promise<ApiResponse<null>>;
  restore: (id: string) => Promise<ApiResponse<null>>;
  hardDelete: (id: string) => Promise<ApiResponse<null>>;
}

/** The addresses every content module of the API has. `path` is its own, such as "/packages". */
export function createResourceService<T extends WithId, V, D = T>(path: string): ResourceService<T, V, D> {
  const getAll = (params?: ListParams) =>
    api.get<ApiResponse<PaginatedResponse<T>>>(`${path}/admin/all`, { params }).then((r) => r.data);

  return {
    getAll,
    getEverything: async (params?: ListParams) => {
      const items: T[] = [];
      for (let page = 1; ; page++) {
        const { data } = await getAll({ ...params, page, perPage: LARGEST_PAGE });
        items.push(...data.items);
        if (page >= data.meta.totalPages) return items;
      }
    },
    getById: (id: string) => api.get<ApiResponse<D>>(`${path}/admin/${id}`).then((r) => r.data),
    create: (data: V) => api.post<ApiResponse<T>>(path, data).then((r) => r.data),
    update: (id: string, data: Partial<V>) => api.patch<ApiResponse<T>>(`${path}/${id}`, data).then((r) => r.data),
    setActive: (id: string, isActive: boolean) => api.patch<ApiResponse<T>>(`${path}/${id}`, { isActive }).then((r) => r.data),
    remove: (id: string) => api.delete<ApiResponse<null>>(`${path}/${id}`).then((r) => r.data),
    reorder: (ids: string[]) => api.put<ApiResponse<null>>(`${path}/order`, { ids }).then((r) => r.data),
    restore: (id: string) => api.post<ApiResponse<null>>(`${path}/${id}/restore`).then((r) => r.data),
    hardDelete: (id: string) => api.delete<ApiResponse<null>>(`${path}/${id}/permanent`).then((r) => r.data),
  };
}

/**
 * The matching hooks. `key` is the first part of its query keys; every change refreshes all of them.
 * `name` starts the messages, such as "Package saved."
 */
export function createResourceHooks<T extends WithId, V, D = T>(key: string, name: string, service: ResourceService<T, V, D>) {
  const useChange = <A>(mutationFn: (variables: A) => Promise<unknown>, successMessage?: string) => {
    const queryClient = useQueryClient();
    return useSafeMutation({ mutationFn, successMessage, onSuccess: () => queryClient.invalidateQueries({ queryKey: [key] }) });
  };

  return {
    useList: (params?: ListParams) =>
      useQuery({ queryKey: [key, "list", params], queryFn: () => service.getAll(params), placeholderData: keepPreviousData }),
    /** Always loaded afresh, so that nobody saves an order based on an old list. */
    useEverything: (params?: ListParams) =>
      useQuery({ queryKey: [key, "everything", params], queryFn: () => service.getEverything(params), staleTime: 0, gcTime: 0 }),
    useOne: (id: string): UseQueryResult<ApiResponse<D>> =>
      useQuery({ queryKey: [key, id], queryFn: () => service.getById(id), enabled: !!id }),
    useCreate: () => {
      const queryClient = useQueryClient();
      return useSafeMutation({
        mutationFn: service.create,
        successMessage: `${name} added.`,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [key] }),
      });
    },
    useUpdate: (id: string) => useChange((data: Partial<V>) => service.update(id, data), `${name} saved.`),
    useSetActive: () => useChange(({ id, isActive }: { id: string; isActive: boolean }) => service.setActive(id, isActive)),
    useRemove: () => useChange(service.remove, `${name} deleted.`),
    useReorder: () => useChange(service.reorder, "Order saved."),
    useRestore: () => useChange(service.restore, `${name} restored.`),
    useHardDelete: () => useChange(service.hardDelete, `${name} deleted for good.`),
  };
}

export type ResourceHooks<T extends WithId, V, D = T> = ReturnType<typeof createResourceHooks<T, V, D>>;
