# dec-web

同志社起業部（Doshisha Entrepreneurship Club）の公式ウェブサイトです。

## 技術スタック

| レイヤー            | 技術                                  |
| ------------------- | ------------------------------------- |
| フレームワーク      | [Astro](https://astro.build/) v5      |
| インタラクティブ UI | React (Astro Islands)                 |
| スタイリング        | Tailwind CSS v4                       |
| バックエンド        | Firebase (Firestore / Auth / Storage) |
| リッチエディタ      | TipTap                                |
| ホスティング        | Vercel                                |

## セットアップ

```bash
# 依存関係のインストール
npm install

# 環境変数の設定
cp .env.example .env
# .env を編集して Firebase の設定値を入力

# 開発サーバーの起動
npm run dev
```

## コマンド

| コマンド          | 説明                                |
| ----------------- | ----------------------------------- |
| `npm run dev`     | 開発サーバー起動 (`localhost:4321`) |
| `npm run build`   | プロダクションビルド                |
| `npm run preview` | ビルド結果のプレビュー              |
| `npm run format`  | コードフォーマット (Prettier)       |

## ディレクトリ構成

```
src/
├── components/
│   ├── common/      # 共通コンポーネント (Header, Footer, SEO 等)
│   ├── home/        # トップページセクション
│   ├── islands/     # 公開ページ React Islands
│   └── admin/       # 管理画面 (React SPA)
├── layouts/         # レイアウトテンプレート
├── lib/             # Firebase, ユーティリティ
├── pages/           # ページルーティング
├── styles/          # グローバルスタイル
└── types/           # TypeScript 型定義
```

## セキュリティについて

このリポジトリに含まれる Firebase の設定値（API キー等）は、Firebase の仕様上クライアントサイドで使用される**公開情報**です。セキュリティは Firebase Security Rules と Firebase Authentication によって担保されています。

詳細は [Firebase のドキュメント](https://firebase.google.com/docs/projects/api-keys) を参照してください。

## ライセンス

[MIT](./LICENSE)
