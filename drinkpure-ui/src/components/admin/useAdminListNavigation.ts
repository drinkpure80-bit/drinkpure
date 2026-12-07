import { useRouter } from "@tanstack/react-router";
import type { AdminSearch } from "@/lib/admin-search";

export function useListNavigation(search: AdminSearch) {
  const router = useRouter();
  return (next: AdminSearch) =>
    void router.navigate({ to: ".", search: { ...search, ...next }, resetScroll: false });
}
