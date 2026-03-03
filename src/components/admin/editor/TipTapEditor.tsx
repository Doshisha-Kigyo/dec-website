import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { useCallback, useRef, useState } from "react";
import { uploadImage } from "../../../lib/firebase-client";

interface TipTapEditorProps {
  content: string;
  onChange: (html: string) => void;
}

function ToolbarButton({
  active,
  disabled,
  onClick,
  label,
  children,
}: {
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded p-1.5 transition-colors ${
        active
          ? "bg-ink/10 text-ink"
          : "text-ink-light hover:bg-ink/5 hover:text-ink"
      } ${disabled ? "opacity-30 cursor-not-allowed" : ""}`}
      aria-label={label}
      aria-pressed={active}
      type="button"
    >
      {children}
    </button>
  );
}

function Toolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !editor) return;

      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        alert("画像は5MB以下にしてください");
        return;
      }

      if (!file.type.startsWith("image/")) {
        alert("画像ファイルのみアップロードできます");
        return;
      }

      setUploading(true);
      try {
        const url = await uploadImage(
          `articles/${Date.now()}_${file.name}`,
          file,
        );
        editor.chain().focus().setImage({ src: url, alt: file.name }).run();
      } catch {
        alert("画像のアップロードに失敗しました");
      } finally {
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    },
    [editor],
  );

  const addLink = useCallback(() => {
    if (!editor) return;
    const url = window.prompt("URLを入力してください");
    if (!url) return;
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);

  if (!editor) return null;

  return (
    <div
      className="flex flex-wrap items-center gap-0.5 border-b border-ink/5 px-2 py-1.5"
      role="toolbar"
      aria-label="テキスト書式"
    >
      <ToolbarButton
        active={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
        label="太字"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M4 2h5a3 3 0 012 5.24A3.5 3.5 0 019.5 14H4V2zm2 5h3a1 1 0 000-2H6v2zm0 2v3h3.5a1.5 1.5 0 000-3H6z" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        active={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        label="斜体"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M6 2h6v2h-2.2l-2.6 8H9v2H3v-2h2.2l2.6-8H6V2z" />
        </svg>
      </ToolbarButton>

      <span className="mx-1 h-4 w-px bg-ink/10" aria-hidden="true" />

      <ToolbarButton
        active={editor.isActive("heading", { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        label="見出し2"
      >
        <span className="text-xs font-bold">H2</span>
      </ToolbarButton>

      <ToolbarButton
        active={editor.isActive("heading", { level: 3 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        label="見出し3"
      >
        <span className="text-xs font-bold">H3</span>
      </ToolbarButton>

      <span className="mx-1 h-4 w-px bg-ink/10" aria-hidden="true" />

      <ToolbarButton
        active={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        label="箇条書き"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <circle cx="3" cy="4" r="1.5" />
          <rect x="6" y="3" width="8" height="2" rx="0.5" />
          <circle cx="3" cy="8" r="1.5" />
          <rect x="6" y="7" width="8" height="2" rx="0.5" />
          <circle cx="3" cy="12" r="1.5" />
          <rect x="6" y="11" width="8" height="2" rx="0.5" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        active={editor.isActive("orderedList")}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        label="番号リスト"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <text x="1" y="5.5" fontSize="5" fontWeight="700">
            1
          </text>
          <rect x="6" y="3" width="8" height="2" rx="0.5" />
          <text x="1" y="9.5" fontSize="5" fontWeight="700">
            2
          </text>
          <rect x="6" y="7" width="8" height="2" rx="0.5" />
          <text x="1" y="13.5" fontSize="5" fontWeight="700">
            3
          </text>
          <rect x="6" y="11" width="8" height="2" rx="0.5" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        active={editor.isActive("blockquote")}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        label="引用"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M3 3h2.5a1 1 0 011 1v2.5a1 1 0 01-1 1H4v1.5c0 .5.5 1 1 1v1.5c-1.5 0-3-1-3-2.5V4a1 1 0 011-1zm6 0h2.5a1 1 0 011 1v2.5a1 1 0 01-1 1H10v1.5c0 .5.5 1 1 1v1.5c-1.5 0-3-1-3-2.5V4a1 1 0 011-1z" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        active={editor.isActive("code")}
        onClick={() => editor.chain().focus().toggleCode().run()}
        label="コード"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <path d="M5 4L1.5 8 5 12" />
          <path d="M11 4l3.5 4L11 12" />
        </svg>
      </ToolbarButton>

      <span className="mx-1 h-4 w-px bg-ink/10" aria-hidden="true" />

      <ToolbarButton
        active={editor.isActive("link")}
        onClick={addLink}
        label="リンク"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <path d="M6.5 9.5a3 3 0 004.24 0l2-2a3 3 0 00-4.24-4.24l-1 1" />
          <path d="M9.5 6.5a3 3 0 00-4.24 0l-2 2a3 3 0 004.24 4.24l1-1" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => fileInputRef.current?.click()}
        label="画像を挿入"
        disabled={uploading}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="2" y="2" width="12" height="12" rx="1" />
          <circle cx="5.5" cy="5.5" r="1.5" />
          <path d="M14 10l-3-3-7 7" />
        </svg>
      </ToolbarButton>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
        aria-hidden="true"
      />
    </div>
  );
}

export function TipTapEditor({ content, onChange }: TipTapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer nofollow",
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "rounded-lg max-w-full",
        },
      }),
    ],
    content,
    onUpdate: ({ editor: e }) => {
      onChange(e.getHTML());
    },
    editorProps: {
      attributes: {
        class: "prose focus:outline-none min-h-[300px] px-5 py-4",
      },
    },
  });

  return (
    <div className="overflow-hidden rounded-lg border border-ink/10 bg-white">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}
