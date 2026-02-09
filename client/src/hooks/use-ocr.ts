import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useOcrProcess() {
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(api.ocr.process.path, {
        method: api.ocr.process.method,
        body: formData,
        credentials: "include",
        // Do NOT set Content-Type header manually for FormData, browser does it with boundary
      });

      if (!res.ok) throw new Error("Failed to process image");
      return api.ocr.process.responses[200].parse(await res.json());
    },
  });
}
