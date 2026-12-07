import useSWR from "swr";
import { fetcher } from "./api";

export function useImages() {
  const { data, error, isLoading } = useSWR("/images", fetcher, { revalidateOnFocus: false });
  return {
    siteImages: data?.siteImages || {},
    menuImages: data?.menuImages || [],
    error,
    isLoading,
  };
}

export function useMenu() {
  const { data, error, isLoading, mutate } = useSWR("/menu", fetcher);
  return { items: data || [], error, isLoading, mutate };
}

export function useCategories() {
  const { data } = useSWR("/categories", fetcher, { revalidateOnFocus: false });
  return data || ["Hot Coffee", "Cold Coffee", "Pastries"];
}
