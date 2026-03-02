import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";

export const SUPPORTED_LANGUAGES = [
  { code: "en-IN", label: "English", nativeLabel: "English" },
  { code: "hi-IN", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "bn-IN", label: "Bengali", nativeLabel: "বাংলা" },
  { code: "ta-IN", label: "Tamil", nativeLabel: "தமிழ்" },
  { code: "te-IN", label: "Telugu", nativeLabel: "తెలుగు" },
  { code: "mr-IN", label: "Marathi", nativeLabel: "मराठी" },
  { code: "gu-IN", label: "Gujarati", nativeLabel: "ગુજરાતી" },
  { code: "kn-IN", label: "Kannada", nativeLabel: "ಕನ್ನಡ" },
  { code: "ml-IN", label: "Malayalam", nativeLabel: "മലയാളം" },
  { code: "od-IN", label: "Odia", nativeLabel: "ଓଡ଼ିଆ" },
  { code: "pa-IN", label: "Punjabi", nativeLabel: "ਪੰਜਾਬੀ" },
] as const;

export type LanguageCode = typeof SUPPORTED_LANGUAGES[number]["code"];

export interface OcrResponse {
  text: string;
  confidence: number;
  engine: "sarvam" | "tesseract";
  language?: string;
}

export function useOcrProcess() {
  return useMutation({
    mutationFn: async ({
      file,
      language = "en-IN",
    }: {
      file: File;
      language?: LanguageCode;
    }): Promise<OcrResponse> => {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("language", language);

      const res = await fetch(api.ocr.process.path, {
        method: api.ocr.process.method,
        body: formData,
        credentials: "include",
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message ?? "Failed to process image");
      }

      return res.json();
    },
  });
}