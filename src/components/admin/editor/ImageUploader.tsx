import { useState, useCallback, useRef } from "react";
import { uploadImage } from "../../../lib/firebase-client";

interface ImageUploaderProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  path?: string;
}

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export function ImageUploader({
  value,
  onChange,
  label = "画像をアップロード",
  path = "uploads",
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);

      if (!ALLOWED_TYPES.includes(file.type)) {
        setError("JPEG, PNG, WebP, GIF のみ対応しています");
        return;
      }
      if (file.size > MAX_SIZE) {
        setError("ファイルサイズは5MB以下にしてください");
        return;
      }

      setUploading(true);
      setProgress(0);

      // Simulate progress for placeholder implementation
      const progressInterval = setInterval(() => {
        setProgress((p) => Math.min(p + 20, 90));
      }, 200);

      try {
        const url = await uploadImage(
          `${path}/${Date.now()}_${file.name}`,
          file,
        );
        clearInterval(progressInterval);
        setProgress(100);
        onChange(url);
      } catch {
        clearInterval(progressInterval);
        setError("アップロードに失敗しました");
      } finally {
        setUploading(false);
        setProgress(0);
      }
    },
    [onChange, path],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      if (inputRef.current) inputRef.current.value = "";
    },
    [handleFile],
  );

  return (
    <div>
      {value ? (
        <div className="relative rounded-lg border border-ink/10 bg-ink/[0.02] p-2">
          <img
            src={value}
            alt="アップロード済み"
            className="h-40 w-full rounded object-cover"
          />
          <button
            onClick={() => onChange("")}
            className="absolute top-3 right-3 rounded-full bg-ink/60 p-1 text-paper transition-colors hover:bg-ink/80"
            aria-label="画像を削除"
            type="button"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 4l6 6M10 4l-6 6" />
            </svg>
          </button>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
          role="button"
          tabIndex={0}
          aria-label={label}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-8 transition-colors ${
            dragOver
              ? "border-ink/30 bg-ink/5"
              : "border-ink/10 bg-ink/[0.02] hover:border-ink/20 hover:bg-ink/[0.04]"
          }`}
        >
          {uploading ? (
            <>
              <div className="mb-2 h-10 w-10 animate-spin rounded-full border-2 border-ink/10 border-t-ink/40" />
              <p className="text-xs text-ink-light">
                アップロード中... {progress}%
              </p>
            </>
          ) : (
            <>
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="mb-2 text-ink-light/40"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="4" y="4" width="24" height="24" rx="2" />
                <circle cx="11" cy="11" r="2.5" />
                <path d="M28 20l-6-6L6 28" />
              </svg>
              <p className="text-xs font-medium text-ink-light">{label}</p>
              <p className="mt-1 text-[10px] text-ink-light/60">
                ドラッグ&ドロップ または クリック (5MB以下)
              </p>
            </>
          )}
        </div>
      )}

      {error && <p className="mt-1.5 text-xs text-accent">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_TYPES.join(",")}
        onChange={handleChange}
        className="hidden"
        aria-hidden="true"
      />
    </div>
  );
}
