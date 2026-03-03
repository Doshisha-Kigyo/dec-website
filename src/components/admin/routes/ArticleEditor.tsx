import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { TipTapEditor } from "../editor/TipTapEditor";
import { ImageUploader } from "../editor/ImageUploader";
import type { Article } from "../../../types";
import {
  getDocument,
  createDocument,
  updateDocument,
  getCurrentUser,
} from "../../../lib/firebase-client";
import DOMPurify from "isomorphic-dompurify";

const AUTO_SAVE_INTERVAL = 30000; // 30s

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\u3040-\u309f\u30a0-\u30ff\u4e00-\u9faf\s-]/g, "")
    .replace(/[\s]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export function ArticleEditor() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const isNew = !slug;

  const [title, setTitle] = useState("");
  const [slugValue, setSlugValue] = useState("");
  const [content, setContent] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [tags, setTags] = useState("");
  const [status, setStatus] = useState<Article["status"]>("draft");
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [slugManual, setSlugManual] = useState(false);
  const [authorUid, setAuthorUid] = useState("");
  const [authorDisplayName, setAuthorDisplayName] = useState("");

  const autoSaveRef = useRef<ReturnType<typeof setInterval> | undefined>(
    undefined,
  );
  const formRef = useRef<{ title: string; content: string; excerpt: string }>({
    title: "",
    content: "",
    excerpt: "",
  });

  // Load current user
  useEffect(() => {
    getCurrentUser().then((user) => {
      if (user) {
        setAuthorUid(user.uid);
        setAuthorDisplayName(user.displayName ?? "Unknown");
      }
    });
  }, []);

  // Load article for edit mode
  useEffect(() => {
    if (!slug) return;
    // TODO: Replace with actual Firestore query by slug
    getDocument<Article>("articles", slug).then((doc) => {
      if (doc) {
        setTitle(doc.title);
        setSlugValue(doc.slug);
        setContent(doc.content);
        setExcerpt(doc.excerpt);
        setCoverImageUrl(doc.coverImageUrl ?? "");
        setTags(doc.tags.join(", "));
        setStatus(doc.status);
        setSlugManual(true);
      }
    });
  }, [slug]);

  // Auto-generate slug from title
  useEffect(() => {
    if (!slugManual && title) {
      setSlugValue(generateSlug(title));
    }
  }, [title, slugManual]);

  // Keep ref in sync for auto-save
  useEffect(() => {
    formRef.current = { title, content, excerpt };
  }, [title, content, excerpt]);

  // Auto-save to localStorage
  useEffect(() => {
    const key = slug ? `article-edit-${slug}` : "article-new";

    autoSaveRef.current = setInterval(() => {
      const data = {
        ...formRef.current,
        coverImageUrl,
        tags,
        status,
        slugValue,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem(key, JSON.stringify(data));
      setLastSaved(new Date());
    }, AUTO_SAVE_INTERVAL);

    return () => {
      if (autoSaveRef.current) clearInterval(autoSaveRef.current);
    };
  }, [slug, coverImageUrl, tags, status, slugValue]);

  // Auto-save on blur
  useEffect(() => {
    const handleBlur = () => {
      const key = slug ? `article-edit-${slug}` : "article-new";
      const data = {
        ...formRef.current,
        coverImageUrl,
        tags,
        status,
        slugValue,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem(key, JSON.stringify(data));
      setLastSaved(new Date());
    };

    window.addEventListener("blur", handleBlur);
    return () => window.removeEventListener("blur", handleBlur);
  }, [slug, coverImageUrl, tags, status, slugValue]);

  // Restore from localStorage on mount
  useEffect(() => {
    if (slug) return; // Skip restore for edit mode (Firestore data takes priority)
    const saved = localStorage.getItem("article-new");
    if (!saved) return;
    try {
      const data = JSON.parse(saved);
      if (data.title) setTitle(data.title);
      if (data.content) setContent(data.content);
      if (data.excerpt) setExcerpt(data.excerpt);
      if (data.coverImageUrl) setCoverImageUrl(data.coverImageUrl);
      if (data.tags) setTags(data.tags);
      if (data.slugValue) {
        setSlugValue(data.slugValue);
        setSlugManual(true);
      }
    } catch {
      // Ignore invalid localStorage data
    }
  }, [slug]);

  const handleSave = useCallback(async () => {
    if (!title.trim()) {
      alert("タイトルを入力してください");
      return;
    }

    setSaving(true);
    try {
      const data = {
        title: title.trim(),
        slug: slugValue || generateSlug(title),
        content,
        excerpt: excerpt.trim(),
        coverImageUrl: coverImageUrl || undefined,
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        status,
        authorId: authorUid,
        authorName: authorDisplayName,
        updatedAt: new Date(),
      };

      if (isNew) {
        await createDocument("articles", {
          ...data,
          createdAt: new Date(),
        });
        localStorage.removeItem("article-new");
      } else {
        await updateDocument("articles", slug!, data);
        localStorage.removeItem(`article-edit-${slug}`);
      }

      setLastSaved(new Date());
      navigate("/admin/articles");
    } catch {
      alert("保存に失敗しました");
    } finally {
      setSaving(false);
    }
  }, [
    title,
    slugValue,
    content,
    excerpt,
    coverImageUrl,
    tags,
    status,
    isNew,
    slug,
    navigate,
    authorUid,
    authorDisplayName,
  ]);

  return (
    <div className="relative">
      <div className={`${showPreview ? "grid grid-cols-2 gap-6" : ""}`}>
        {/* Editor */}
        <div className="space-y-6">
          {/* Title */}
          <div>
            <label
              htmlFor="article-title"
              className="mb-1.5 block text-xs font-medium text-ink-light"
            >
              タイトル
            </label>
            <input
              id="article-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="記事タイトルを入力"
              className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 font-serif text-lg font-bold text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
              aria-required="true"
            />
          </div>

          {/* Slug */}
          <div>
            <label
              htmlFor="article-slug"
              className="mb-1.5 block text-xs font-medium text-ink-light"
            >
              スラッグ (URL)
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-ink-light/40">/blog/</span>
              <input
                id="article-slug"
                type="text"
                value={slugValue}
                onChange={(e) => {
                  setSlugValue(e.target.value);
                  setSlugManual(true);
                }}
                placeholder="auto-generated-slug"
                className="flex-1 rounded-lg border border-ink/10 bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
              />
            </div>
          </div>

          {/* Content */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-light">
              本文
            </label>
            <TipTapEditor content={content} onChange={setContent} />
          </div>

          {/* Excerpt */}
          <div>
            <label
              htmlFor="article-excerpt"
              className="mb-1.5 block text-xs font-medium text-ink-light"
            >
              抜粋
            </label>
            <textarea
              id="article-excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="記事の要約を入力（一覧表示用）"
              rows={3}
              className="w-full resize-none rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
            />
          </div>

          {/* Cover image */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-light">
              カバー画像
            </label>
            <ImageUploader
              value={coverImageUrl}
              onChange={setCoverImageUrl}
              path="articles/covers"
              label="カバー画像をアップロード"
            />
          </div>

          {/* Tags */}
          <div>
            <label
              htmlFor="article-tags"
              className="mb-1.5 block text-xs font-medium text-ink-light"
            >
              タグ（カンマ区切り）
            </label>
            <input
              id="article-tags"
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="活動報告, イベント, お知らせ"
              className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
            />
          </div>

          {/* Status + Actions */}
          <div className="flex items-center justify-between gap-4 rounded-xl border border-ink/5 bg-white p-4">
            <div className="flex items-center gap-3">
              <label className="text-xs font-medium text-ink-light">
                ステータス
              </label>
              <button
                onClick={() =>
                  setStatus((s) => (s === "draft" ? "published" : "draft"))
                }
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  status === "published" ? "bg-sage" : "bg-ink/10"
                }`}
                role="switch"
                aria-checked={status === "published"}
                aria-label="公開ステータス"
                type="button"
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                    status === "published" ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
              <span className="text-xs text-ink-light">
                {status === "published" ? "公開" : "下書き"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {lastSaved && (
                <span className="text-[10px] text-ink-light/60">
                  自動保存:{" "}
                  {lastSaved.toLocaleTimeString("ja-JP", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              )}
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="rounded-lg border border-ink/10 px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-ink/5"
                type="button"
              >
                {showPreview ? "プレビューを閉じる" : "プレビュー"}
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="rounded-lg bg-ink px-5 py-2 text-sm font-medium text-paper transition-colors hover:bg-ink-light disabled:opacity-40"
                type="button"
              >
                {saving ? "保存中..." : "保存"}
              </button>
            </div>
          </div>
        </div>

        {/* Preview panel */}
        {showPreview && (
          <div className="sticky top-0 max-h-screen overflow-y-auto rounded-xl border border-ink/5 bg-white p-8">
            <h2 className="mb-6 font-serif text-2xl font-bold text-ink">
              {title || "タイトル未入力"}
            </h2>
            {coverImageUrl && (
              <img
                src={coverImageUrl}
                alt="カバー"
                className="mb-6 w-full rounded-lg object-cover"
              />
            )}
            <div
              className="prose"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(content),
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
