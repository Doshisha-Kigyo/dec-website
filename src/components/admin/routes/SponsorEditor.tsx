import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ImageUploader } from "../editor/ImageUploader";
import type { Sponsor } from "../../../types";
import {
  getDocument,
  createDocument,
  updateDocument,
} from "../../../lib/firebase-client";

export function SponsorEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = !id;

  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [description, setDescription] = useState("");
  const [tier, setTier] = useState<Sponsor["tier"]>("silver");
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    getDocument<Sponsor>("sponsors", id).then((doc) => {
      if (doc) {
        setName(doc.name);
        setLogoUrl(doc.logoUrl ?? "");
        setWebsiteUrl(doc.websiteUrl ?? "");
        setDescription(doc.description ?? "");
        setTier(doc.tier);
        setIsActive(doc.isActive);
        setSortOrder(doc.sortOrder);
      }
    });
  }, [id]);

  const handleSave = useCallback(async () => {
    if (!name.trim()) {
      alert("企業名を入力してください");
      return;
    }

    setSaving(true);
    try {
      const data = {
        name: name.trim(),
        logoUrl: logoUrl || undefined,
        websiteUrl: websiteUrl.trim() || undefined,
        description: description.trim() || undefined,
        tier,
        isActive,
        sortOrder,
        updatedAt: new Date(),
      };

      if (isNew) {
        await createDocument("sponsors", { ...data, createdAt: new Date() });
      } else {
        await updateDocument("sponsors", id!, data);
      }

      navigate("/admin/sponsors");
    } catch {
      alert("保存に失敗しました");
    } finally {
      setSaving(false);
    }
  }, [
    name,
    logoUrl,
    websiteUrl,
    description,
    tier,
    isActive,
    sortOrder,
    isNew,
    id,
    navigate,
  ]);

  return (
    <div className="space-y-6">
      {/* Logo */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-ink-light">
          企業ロゴ
        </label>
        <div className="max-w-xs">
          <ImageUploader
            value={logoUrl}
            onChange={setLogoUrl}
            path="sponsors/logos"
            label="ロゴをアップロード"
          />
        </div>
      </div>

      {/* Name */}
      <div>
        <label
          htmlFor="sponsor-name"
          className="mb-1.5 block text-xs font-medium text-ink-light"
        >
          企業名
        </label>
        <input
          id="sponsor-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="テクノロジー株式会社"
          className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
          aria-required="true"
        />
      </div>

      {/* Website */}
      <div>
        <label
          htmlFor="sponsor-website"
          className="mb-1.5 block text-xs font-medium text-ink-light"
        >
          ウェブサイト
        </label>
        <input
          id="sponsor-website"
          type="url"
          value={websiteUrl}
          onChange={(e) => setWebsiteUrl(e.target.value)}
          placeholder="https://example.com"
          className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
        />
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="sponsor-description"
          className="mb-1.5 block text-xs font-medium text-ink-light"
        >
          説明（任意）
        </label>
        <textarea
          id="sponsor-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="協賛内容や企業の説明"
          rows={3}
          className="w-full resize-none rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
        />
      </div>

      {/* Tier + Sort */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="sponsor-tier"
            className="mb-1.5 block text-xs font-medium text-ink-light"
          >
            ティア
          </label>
          <select
            id="sponsor-tier"
            value={tier}
            onChange={(e) => setTier(e.target.value as Sponsor["tier"])}
            className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink focus:border-ink/20 focus:outline-none"
          >
            <option value="platinum">プラチナ</option>
            <option value="gold">ゴールド</option>
            <option value="silver">シルバー</option>
            <option value="bronze">ブロンズ</option>
            <option value="partner">パートナー</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="sponsor-sort"
            className="mb-1.5 block text-xs font-medium text-ink-light"
          >
            表示順
          </label>
          <input
            id="sponsor-sort"
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
            min={0}
            className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink focus:border-ink/20 focus:outline-none"
          />
        </div>
      </div>

      {/* Toggle + Actions */}
      <div className="flex items-center justify-between gap-4 rounded-xl border border-ink/5 bg-white p-4">
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-ink-light">有効</label>
          <button
            onClick={() => setIsActive(!isActive)}
            className={`relative h-6 w-11 rounded-full transition-colors ${
              isActive ? "bg-sage" : "bg-ink/10"
            }`}
            role="switch"
            aria-checked={isActive}
            aria-label="有効ステータス"
            type="button"
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                isActive ? "left-[22px]" : "left-0.5"
              }`}
            />
          </button>
          <span className="text-xs text-ink-light">
            {isActive ? "有効" : "無効"}
          </span>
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
