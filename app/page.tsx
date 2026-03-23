"use client";

import { useState, useCallback } from "react";
import { Sparkles, RotateCcw, AlertTriangle } from "lucide-react";
import Header from "./components/Header";
import ImageUploader from "./components/ImageUploader";
import NutritionResults, {
  type NutritionData,
} from "./components/NutritionResults";

export default function Home() {
  const [preview, setPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<NutritionData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async (file: File) => {
    setError(null);
    setResult(null);
    setIsLoading(true);

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        setError(data.error || "Analysis failed. Please try again.");
        return;
      }

      setResult(data as NutritionData);
    } catch {
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleClear = useCallback(() => {
    setPreview(null);
    setResult(null);
    setError(null);
  }, []);

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6">
        {/* Hero Section */}
        {!preview && !result && (
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-100 to-red-100 dark:from-orange-900/30 dark:to-red-900/30">
              <Sparkles className="h-7 w-7 text-orange-500" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
              Snap. Analyze. Track.
            </h1>
            <p className="mx-auto mt-3 max-w-md text-base text-zinc-500 dark:text-zinc-400">
              Upload a photo of your meal and get instant AI-powered calorie
              estimates, macro breakdowns, and ingredient analysis.
            </p>
          </div>
        )}

        {/* Upload Area */}
        <ImageUploader
          onAnalyze={handleAnalyze}
          isLoading={isLoading}
          preview={preview}
          onClear={handleClear}
        />

        {/* Error */}
        {error && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
            <div>
              <p className="text-sm font-medium text-red-800 dark:text-red-300">
                Analysis Failed
              </p>
              <p className="mt-0.5 text-sm text-red-600 dark:text-red-400">
                {error}
              </p>
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="mt-6 space-y-4">
            <NutritionResults data={result} />
            <button
              onClick={handleClear}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <RotateCcw className="h-4 w-4" />
              Analyze Another Meal
            </button>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-12 border-t border-zinc-100 pt-6 text-center text-xs text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">
          <p>
            Calorie estimates are AI-generated approximations. For medical
            dietary needs, consult a professional nutritionist.
          </p>
        </footer>
      </main>
    </>
  );
}
