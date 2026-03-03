import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { TipTapEditor } from "../editor/TipTapEditor";
import { ImageUploader } from "../editor/ImageUploader";
import type { Event } from "../../../types";
import {
  getDocument,
  createDocument,
  updateDocument,
} from "../../../lib/firebase-client";

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\u3040-\u309f\u30a0-\u30ff\u4e00-\u9faf\s-]/g, "")
    .replace(/[\s]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

function toDateTimeLocal(date: Date): string {
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function EventEditor() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const isNew = !slug;

  const [title, setTitle] = useState("");
  const [slugValue, setSlugValue] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventEndDate, setEventEndDate] = useState("");
  const [location, setLocation] = useState("");
  const [locationUrl, setLocationUrl] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [status, setStatus] = useState<Event["status"]>("draft");
  const [saving, setSaving] = useState(false);
  const [slugManual, setSlugManual] = useState(false);

  useEffect(() => {
    if (!slug) return;
    getDocument<Event>("events", slug).then((doc) => {
      if (doc) {
        setTitle(doc.title);
        setSlugValue(doc.slug);
        setDescription(doc.description);
        setContent(doc.content);
        setCoverImageUrl(doc.coverImageUrl ?? "");
        setEventDate(toDateTimeLocal(doc.eventDate));
        if (doc.eventEndDate)
          setEventEndDate(toDateTimeLocal(doc.eventEndDate));
        setLocation(doc.location);
        setLocationUrl(doc.locationUrl ?? "");
        setIsPublic(doc.isPublic);
        setStatus(doc.status);
        setSlugManual(true);
      }
    });
  }, [slug]);

  useEffect(() => {
    if (!slugManual && title) {
      setSlugValue(generateSlug(title));
    }
  }, [title, slugManual]);

  const handleSave = useCallback(async () => {
    if (!title.trim()) {
      alert("タイトルを入力してください");
      return;
    }
    if (!eventDate) {
      alert("開催日時を入力してください");
      return;
    }

    setSaving(true);
    try {
      const data = {
        title: title.trim(),
        slug: slugValue || generateSlug(title),
        description: description.trim(),
        content,
        coverImageUrl: coverImageUrl || undefined,
        eventDate: new Date(eventDate),
        eventEndDate: eventEndDate ? new Date(eventEndDate) : undefined,
        location: location.trim(),
        locationUrl: locationUrl.trim() || undefined,
        isPublic,
        status,
        updatedAt: new Date(),
      };

      if (isNew) {
        await createDocument("events", { ...data, createdAt: new Date() });
      } else {
        await updateDocument("events", slug!, data);
      }

      navigate("/admin/events");
    } catch {
      alert("保存に失敗しました");
    } finally {
      setSaving(false);
    }
  }, [
    title,
    slugValue,
    description,
    content,
    coverImageUrl,
    eventDate,
    eventEndDate,
    location,
    locationUrl,
    isPublic,
    status,
    isNew,
    slug,
    navigate,
  ]);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <label
          htmlFor="event-title"
          className="mb-1.5 block text-xs font-medium text-ink-light"
        >
          タイトル
        </label>
        <input
          id="event-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="イベント名を入力"
          className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 font-serif text-lg font-bold text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
          aria-required="true"
        />
      </div>

      {/* Slug */}
      <div>
        <label
          htmlFor="event-slug"
          className="mb-1.5 block text-xs font-medium text-ink-light"
        >
          スラッグ (URL)
        </label>
        <div className="flex items-center gap-2">
          <span className="text-xs text-ink-light/40">/events/</span>
          <input
            id="event-slug"
            type="text"
            value={slugValue}
            onChange={(e) => {
              setSlugValue(e.target.value);
              setSlugManual(true);
            }}
            className="flex-1 rounded-lg border border-ink/10 bg-white px-3 py-2 text-sm text-ink focus:border-ink/20 focus:outline-none"
          />
        </div>
      </div>

      {/* Date/Time */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="event-date"
            className="mb-1.5 block text-xs font-medium text-ink-light"
          >
            開催日時
          </label>
          <input
            id="event-date"
            type="datetime-local"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink focus:border-ink/20 focus:outline-none"
            aria-required="true"
          />
        </div>
        <div>
          <label
            htmlFor="event-end-date"
            className="mb-1.5 block text-xs font-medium text-ink-light"
          >
            終了日時（任意）
          </label>
          <input
            id="event-end-date"
            type="datetime-local"
            value={eventEndDate}
            onChange={(e) => setEventEndDate(e.target.value)}
            className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink focus:border-ink/20 focus:outline-none"
          />
        </div>
      </div>

      {/* Location */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="event-location"
            className="mb-1.5 block text-xs font-medium text-ink-light"
          >
            場所
          </label>
          <input
            id="event-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="同志社大学 今出川キャンパス"
            className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="event-location-url"
            className="mb-1.5 block text-xs font-medium text-ink-light"
          >
            場所のURL（任意）
          </label>
          <input
            id="event-location-url"
            type="url"
            value={locationUrl}
            onChange={(e) => setLocationUrl(e.target.value)}
            placeholder="https://maps.google.com/..."
            className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="event-description"
          className="mb-1.5 block text-xs font-medium text-ink-light"
        >
          概要
        </label>
        <textarea
          id="event-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="イベントの概要を入力（一覧表示用）"
          rows={3}
          className="w-full resize-none rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
        />
      </div>

      {/* Content */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-ink-light">
          詳細内容
        </label>
        <TipTapEditor content={content} onChange={setContent} />
      </div>

      {/* Cover image */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-ink-light">
          カバー画像
        </label>
        <ImageUploader
          value={coverImageUrl}
          onChange={setCoverImageUrl}
          path="events/covers"
          label="カバー画像をアップロード"
        />
      </div>

      {/* Toggles + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-ink/5 bg-white p-4">
        <div className="flex items-center gap-6">
          {/* isPublic */}
          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-ink-light">公開</label>
            <button
              onClick={() => setIsPublic(!isPublic)}
              className={`relative h-6 w-11 rounded-full transition-colors ${
                isPublic ? "bg-sage" : "bg-ink/10"
              }`}
              role="switch"
              aria-checked={isPublic}
              aria-label="公開設定"
              type="button"
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                  isPublic ? "left-[22px]" : "left-0.5"
                }`}
              />
            </button>
          </div>

          {/* status */}
          <div className="flex items-center gap-2">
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
        </div>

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
  );
}
