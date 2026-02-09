import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type GeneratePdfRequest } from "@shared/routes";

export function usePapers() {
  return useQuery({
    queryKey: [api.papers.list.path],
    queryFn: async () => {
      const res = await fetch(api.papers.list.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch papers");
      return api.papers.list.responses[200].parse(await res.json());
    },
  });
}

export function usePaper(id: number) {
  return useQuery({
    queryKey: [api.papers.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.papers.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch paper");
      return api.papers.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useGeneratePaper() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: GeneratePdfRequest) => {
      const res = await fetch(api.papers.generate.path, {
        method: api.papers.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 402) throw new Error("Insufficient credits");
        if (res.status === 400) throw new Error("Invalid paper data");
        throw new Error("Failed to generate paper");
      }
      return api.papers.generate.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.papers.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.auth.me.path] }); // Update credits
    },
  });
}
