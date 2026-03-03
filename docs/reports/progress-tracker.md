# dec-web 進捗管理

**最終更新**: 2026-03-02

---

## フェーズ進捗

| フェーズ | 内容                              | 状態    | 完了日     |
| -------- | --------------------------------- | ------- | ---------- |
| Phase 1  | 基盤構築                          | ✅ 完了 | 2026-03-02 |
| Phase 2  | Firebase + CMS バックエンド       | ✅ 完了 | 2026-03-02 |
| Phase 3  | CMS 機能（CRUD + TipTap）         | ✅ 完了 | 2026-03-02 |
| Phase 4  | 公開ページ + SEO + パフォーマンス | ✅ 完了 | 2026-03-02 |

---

## 詳細タスク

### Phase 1: 基盤構築

- [x] プロジェクトスキャフォールド + リポジトリ作成
- [x] デザインシステム移植 + フォントセルフホスト
- [x] BaseLayout + Header + Footer + モバイルナビ
- [x] 全12公開ページシェル + Hero + 404
- [x] Vercel デプロイ + セキュリティヘッダー + Pagefind

### Phase 2: Firebase + CMS バックエンド

- [x] Firebase SDK 統合（Client + Admin）
- [x] 認証 + ミドルウェア + セッション管理
- [x] Firestore + Storage セキュリティルール

### Phase 3: CMS 機能

- [x] 管理画面基盤（AdminApp + React Router + UI）
- [x] TipTap エディタ + SafeHTML + 自動保存
- [x] ブログ記事 CRUD + プレビュー
- [x] イベント・メンバー・協賛企業 CRUD
- [x] ユーザー管理 + ダッシュボード + 再ビルド

### Phase 4: 公開ページ + 仕上げ

- [x] 全12公開ページのコンテンツ実装
- [x] Firestore データ連携（ビルド時取得）
- [x] SEO（CSP, canonical, structured data）
- [x] CSS アニメーション（scroll-based + @starting-style）
- [x] パフォーマンス最適化（code splitting, manualChunks）
- [x] アクセシビリティ（WCAG 2.1 AA）

---

## 未実装・残課題

| 項目                      | 優先度  | 状態   | 備考             |
| ------------------------- | ------- | ------ | ---------------- |
| Firebase プロジェクト作成 | 🔴 必須 | 未着手 | ユーザー操作必要 |
| Vercel 環境変数設定       | 🔴 必須 | 未着手 | ユーザー操作必要 |
| メール送信サービス接続    | 🟠 高   | 未実装 | SendGrid/Resend  |
| Pagefind 検索 UI          | 🟡 中   | 未実装 | SearchBar.tsx    |
| OG 画像生成               | 🟡 中   | 未実装 | Nano Banana Pro  |
| Firebase App Check        | 🟢 低   | 未設定 | 本番リリース後   |
| Firebase API キー制限     | 🟢 低   | 未設定 | HTTP referrer    |
| Google Search Console     | 🟢 低   | 未登録 | サイトマップ送信 |

---

## Git ログ（主要コミット）

| SHA       | メッセージ                                             | 日付       |
| --------- | ------------------------------------------------------ | ---------- |
| `7c83f0f` | Merge branch 'feature/seo-perf-a11y' into develop      | 2026-03-02 |
| `f5a5f7d` | feat: 全12公開ページのコンテンツ実装                   | 2026-03-02 |
| `f5eb458` | feat: add SEO, animations, perf, a11y                  | 2026-03-02 |
| `e072a01` | Merge branch 'feature/admin-cms' into develop          | 2026-03-02 |
| `e38c1c0` | fix: make Firebase Admin SDK graceful without env vars | 2026-03-02 |
| `1b51eb3` | Merge branch 'feature/seo-ogp' into develop            | 2026-03-02 |
| `2f1eef8` | Merge branch 'feature/firebase-prep' into develop      | 2026-03-02 |
| `0e956f4` | feat: add design system, fonts, and prose styles       | 2026-03-02 |
| `0635f9a` | chore: scaffold Astro v5 project                       | 2026-03-02 |

---

_タスク完了時・新課題発見時に更新_
