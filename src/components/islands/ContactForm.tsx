import { useState, useRef, type FormEvent } from "react";

const SUBJECT_OPTIONS = [
  { value: "", label: "選択してください" },
  { value: "入部について", label: "入部について" },
  { value: "イベントについて", label: "イベントについて" },
  { value: "協賛について", label: "協賛について" },
  { value: "メディア取材", label: "メディア取材" },
  { value: "その他", label: "その他" },
] as const;

interface FormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

type FormStatus = "idle" | "submitting" | "success" | "error";

export default function ContactForm() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errors, setErrors] = useState<FormErrors>({});
  const [errorMessage, setErrorMessage] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  function validate(data: FormData): FormErrors {
    const errs: FormErrors = {};
    const name = (data.get("name") as string).trim();
    const email = (data.get("email") as string).trim();
    const subject = (data.get("subject") as string).trim();
    const message = (data.get("message") as string).trim();

    if (!name) errs.name = "お名前を入力してください";
    if (!email) {
      errs.email = "メールアドレスを入力してください";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = "正しいメールアドレスを入力してください";
    }
    if (!subject) errs.subject = "お問い合わせ種別を選択してください";
    if (!message) {
      errs.message = "お問い合わせ内容を入力してください";
    } else if (message.length < 10) {
      errs.message = "お問い合わせ内容は10文字以上で入力してください";
    }

    return errs;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage("");

    const data = new FormData(e.currentTarget);

    const validationErrors = validate(data);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          subject: data.get("subject"),
          message: data.get("message"),
          "cf-turnstile-response": data.get("cf-turnstile-response"),
          _honey: data.get("_honey"),
        }),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "送信に失敗しました");
      }

      setStatus("success");
      formRef.current?.reset();
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "送信中にエラーが発生しました",
      );
    }
  }

  if (status === "success") {
    return (
      <div
        class="rounded-lg border border-sage/30 bg-sage/5 p-8 text-center"
        role="status"
      >
        <p class="text-lg font-medium text-ink">
          お問い合わせありがとうございます
        </p>
        <p class="mt-2 text-ink-light">
          内容を確認の上、担当者よりご連絡いたします。
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setErrors({});
            setErrorMessage("");
          }}
          class="mt-6 inline-flex items-center rounded-lg border border-ink/10 px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-ink/5"
        >
          新しいお問い合わせ
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate class="space-y-6">
      {status === "error" && errorMessage && (
        <div
          class="rounded-lg border border-accent/30 bg-accent/5 p-4 text-sm text-accent-text"
          role="alert"
        >
          {errorMessage}
        </div>
      )}

      {/* Honeypot */}
      <div class="hidden" aria-hidden="true">
        <label htmlFor="contact-honey">
          このフィールドは空のままにしてください
        </label>
        <input
          type="text"
          id="contact-honey"
          name="_honey"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {/* Name */}
      <div>
        <label
          htmlFor="contact-name"
          class="block text-sm font-medium text-ink"
        >
          お名前 <span class="text-accent">*</span>
        </label>
        <input
          type="text"
          id="contact-name"
          name="name"
          required
          autoComplete="name"
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          aria-invalid={errors.name ? "true" : undefined}
          class="mt-1 block w-full rounded-lg border border-ink/10 bg-paper px-4 py-3 text-ink placeholder:text-ink-light/50 transition-colors focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          placeholder="山田 太郎"
        />
        {errors.name && (
          <p
            id="contact-name-error"
            class="mt-1 text-sm text-accent-text"
            role="alert"
          >
            {errors.name}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label
          htmlFor="contact-email"
          class="block text-sm font-medium text-ink"
        >
          メールアドレス <span class="text-accent">*</span>
        </label>
        <input
          type="email"
          id="contact-email"
          name="email"
          required
          autoComplete="email"
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          aria-invalid={errors.email ? "true" : undefined}
          class="mt-1 block w-full rounded-lg border border-ink/10 bg-paper px-4 py-3 text-ink placeholder:text-ink-light/50 transition-colors focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          placeholder="example@example.com"
        />
        {errors.email && (
          <p
            id="contact-email-error"
            class="mt-1 text-sm text-accent-text"
            role="alert"
          >
            {errors.email}
          </p>
        )}
      </div>

      {/* Subject */}
      <div>
        <label
          htmlFor="contact-subject"
          class="block text-sm font-medium text-ink"
        >
          お問い合わせ種別 <span class="text-accent">*</span>
        </label>
        <select
          id="contact-subject"
          name="subject"
          required
          aria-describedby={
            errors.subject ? "contact-subject-error" : undefined
          }
          aria-invalid={errors.subject ? "true" : undefined}
          class="mt-1 block w-full rounded-lg border border-ink/10 bg-paper px-4 py-3 text-ink transition-colors focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
        >
          {SUBJECT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={!opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {errors.subject && (
          <p
            id="contact-subject-error"
            class="mt-1 text-sm text-accent-text"
            role="alert"
          >
            {errors.subject}
          </p>
        )}
      </div>

      {/* Message */}
      <div>
        <label
          htmlFor="contact-message"
          class="block text-sm font-medium text-ink"
        >
          お問い合わせ内容 <span class="text-accent">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={6}
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          aria-invalid={errors.message ? "true" : undefined}
          class="mt-1 block w-full rounded-lg border border-ink/10 bg-paper px-4 py-3 text-ink placeholder:text-ink-light/50 transition-colors focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent resize-y"
          placeholder="お問い合わせ内容をご記入ください"
        />
        {errors.message && (
          <p
            id="contact-message-error"
            class="mt-1 text-sm text-accent-text"
            role="alert"
          >
            {errors.message}
          </p>
        )}
      </div>

      {/* Cloudflare Turnstile */}
      {import.meta.env.PUBLIC_TURNSTILE_SITE_KEY && (
        <div
          class="cf-turnstile"
          data-sitekey={import.meta.env.PUBLIC_TURNSTILE_SITE_KEY}
          data-theme="light"
        />
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        class="inline-flex w-full items-center justify-center rounded-lg bg-ink px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-ink-light disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "submitting" ? (
          <>
            <svg
              class="mr-2 h-4 w-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            送信中...
          </>
        ) : (
          "送信する"
        )}
      </button>
    </form>
  );
}
