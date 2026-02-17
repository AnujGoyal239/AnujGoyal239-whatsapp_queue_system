import useSWR from "swr";

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

export function useQueue() {
  const { data, error, isLoading, mutate } = useSWR("/api/dashboard/today", fetcher, {
    refreshInterval: 5000,
  });

  return {
    data: (data?.data ?? []) as any[],
    error,
    isLoading,
    mutate,
  };
}

