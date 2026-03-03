import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ImageUploader } from "../editor/ImageUploader";
import type { Member } from "../../../types";
import {
  getDocument,
  createDocument,
  updateDocument,
} from "../../../lib/firebase-client";

export function MemberEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = !id;

  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [memberType, setMemberType] = useState<Member["memberType"]>("active");
  const [twitter, setTwitter] = useState("");
  const [github, setGithub] = useState("");
  const [website, setWebsite] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    getDocument<Member>("members", id).then((doc) => {
      if (doc) {
        setName(doc.name);
        setNameEn(doc.nameEn ?? "");
        setRole(doc.role);
        setBio(doc.bio);
        setPhotoUrl(doc.photoUrl ?? "");
        setMemberType(doc.memberType);
        setTwitter(doc.socialLinks.twitter ?? "");
        setGithub(doc.socialLinks.github ?? "");
        setWebsite(doc.socialLinks.website ?? "");
        setSortOrder(doc.sortOrder);
        setIsPublic(doc.isPublic);
      }
    });
  }, [id]);

  const handleSave = useCallback(async () => {
    if (!name.trim()) {
      alert("名前を入力してください");
      return;
    }

    setSaving(true);
    try {
      const data = {
        name: name.trim(),
        nameEn: nameEn.trim() || undefined,
        role: role.trim(),
        bio: bio.trim(),
        photoUrl: photoUrl || undefined,
        memberType,
        socialLinks: {
          twitter: twitter.trim() || undefined,
          github: github.trim() || undefined,
          website: website.trim() || undefined,
        },
        sortOrder,
        isPublic,
        updatedAt: new Date(),
      };

      if (isNew) {
        await createDocument("members", { ...data, createdAt: new Date() });
      } else {
        await updateDocument("members", id!, data);
      }

      navigate("/admin/members");
    } catch {
      alert("保存に失敗しました");
    } finally {
      setSaving(false);
    }
  }, [
    name,
    nameEn,
    role,
    bio,
    photoUrl,
    memberType,
    twitter,
    github,
    website,
    sortOrder,
    isPublic,
    isNew,
    id,
    navigate,
  ]);

  return (
    <div className="space-y-6">
      {/* Photo */}
      <div>
        <label className="mb-1.5 block text-xs font-medium text-ink-light">
          プロフィール写真
        </label>
        <div className="max-w-xs">
          <ImageUploader
            value={photoUrl}
            onChange={setPhotoUrl}
            path="members/photos"
            label="写真をアップロード"
          />
        </div>
      </div>

      {/* Name */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="member-name"
            className="mb-1.5 block text-xs font-medium text-ink-light"
          >
            名前
          </label>
          <input
            id="member-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="田中太郎"
            className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
            aria-required="true"
          />
        </div>
        <div>
          <label
            htmlFor="member-name-en"
            className="mb-1.5 block text-xs font-medium text-ink-light"
          >
            名前（英語・任意）
          </label>
          <input
            id="member-name-en"
            type="text"
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            placeholder="Taro Tanaka"
            className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
          />
        </div>
      </div>

      {/* Role + Type */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="member-role"
            className="mb-1.5 block text-xs font-medium text-ink-light"
          >
            役職
          </label>
          <input
            id="member-role"
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="代表"
            className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="member-type"
            className="mb-1.5 block text-xs font-medium text-ink-light"
          >
            メンバー種別
          </label>
          <select
            id="member-type"
            value={memberType}
            onChange={(e) =>
              setMemberType(e.target.value as Member["memberType"])
            }
            className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink focus:border-ink/20 focus:outline-none"
          >
            <option value="executive">役員</option>
            <option value="active">現役部員</option>
            <option value="obog">OB/OG</option>
          </select>
        </div>
      </div>

      {/* Bio */}
      <div>
        <label
          htmlFor="member-bio"
          className="mb-1.5 block text-xs font-medium text-ink-light"
        >
          自己紹介
        </label>
        <textarea
          id="member-bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="簡単な自己紹介を入力"
          rows={4}
          className="w-full resize-none rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
        />
      </div>

      {/* Social Links */}
      <fieldset>
        <legend className="mb-3 text-xs font-medium text-ink-light">
          ソーシャルリンク
        </legend>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="member-twitter"
              className="mb-1 block text-[10px] text-ink-light/60"
            >
              Twitter / X
            </label>
            <input
              id="member-twitter"
              type="url"
              value={twitter}
              onChange={(e) => setTwitter(e.target.value)}
              placeholder="https://x.com/..."
              className="w-full rounded-lg border border-ink/10 bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="member-github"
              className="mb-1 block text-[10px] text-ink-light/60"
            >
              GitHub
            </label>
            <input
              id="member-github"
              type="url"
              value={github}
              onChange={(e) => setGithub(e.target.value)}
              placeholder="https://github.com/..."
              className="w-full rounded-lg border border-ink/10 bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="member-website"
              className="mb-1 block text-[10px] text-ink-light/60"
            >
              ウェブサイト
            </label>
            <input
              id="member-website"
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-ink/10 bg-white px-3 py-2 text-sm text-ink placeholder:text-ink-light/30 focus:border-ink/20 focus:outline-none"
            />
          </div>
        </div>
      </fieldset>

      {/* Sort Order */}
      <div className="max-w-[200px]">
        <label
          htmlFor="member-sort"
          className="mb-1.5 block text-xs font-medium text-ink-light"
        >
          表示順
        </label>
        <input
          id="member-sort"
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(Number(e.target.value))}
          min={0}
          className="w-full rounded-lg border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink focus:border-ink/20 focus:outline-none"
        />
      </div>

      {/* Toggle + Actions */}
      <div className="flex items-center justify-between gap-4 rounded-xl border border-ink/5 bg-white p-4">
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
          <span className="text-xs text-ink-light">
            {isPublic ? "公開" : "非公開"}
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
