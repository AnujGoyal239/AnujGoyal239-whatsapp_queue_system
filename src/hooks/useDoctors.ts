import useSWR from "swr";

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
};

export function useDoctors() {
  const { data, error, isLoading, mutate } = useSWR("/api/doctors", fetcher);

  return {
    data: (data?.data ?? []) as any[],
    error,
    isLoading,
    mutate,
  };
}

