"use client";

import { useCallback, useState, useRef } from "react";
import { Upload, Camera, X, Loader2 } from "lucide-react";

interface ImageUploaderProps {
  onAnalyze: (file: File) => void;
  isLoading: boolean;
  preview: string | null;
  onClear: () => void;
}

export default function ImageUploader({
  onAnalyze,
  isLoading,
  preview,
  onClear,
}: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      onAnalyze(file);
    },
    [onAnalyze]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  if (preview) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="relative aspect-video w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="Food preview"
            className="h-full w-full object-cover"
          />
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/60 backdrop-blur-sm">
              <Loader2 className="h-10 w-10 animate-spin text-white" />
              <p className="text-sm font-medium text-white">
                Analyzing your food...
              </p>
            </div>
          )}
          {!isLoading && (
            <button
              onClick={onClear}
              className="absolute right-3 top-3 rounded-full bg-black/50 p-1.5 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`group cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition-all ${
        isDragging
          ? "border-orange-400 bg-orange-50 dark:border-orange-500 dark:bg-orange-950/20"
          : "border-zinc-300 bg-zinc-50 hover:border-orange-300 hover:bg-orange-50/50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-orange-600 dark:hover:bg-orange-950/10"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="hidden"
        capture="environment"
      />
      <div className="flex flex-col items-center gap-4">
        <div
          className={`rounded-2xl p-4 transition-colors ${
            isDragging
              ? "bg-orange-100 dark:bg-orange-900/30"
              : "bg-zinc-100 group-hover:bg-orange-100 dark:bg-zinc-800 dark:group-hover:bg-orange-900/30"
          }`}
        >
          <Upload
            className={`h-8 w-8 transition-colors ${
              isDragging
                ? "text-orange-500"
                : "text-zinc-400 group-hover:text-orange-500 dark:text-zinc-500"
            }`}
          />
        </div>
        <div>
          <p className="text-base font-semibold text-zinc-700 dark:text-zinc-300">
            Drop your food photo here
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            or click to browse
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-zinc-100 px-4 py-2 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          <Camera className="h-3.5 w-3.5" />
          Supports JPG, PNG, WebP
        </div>
      </div>
    </div>
  );
}
