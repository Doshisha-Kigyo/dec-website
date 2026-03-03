# Contributing

dec-web へのコントリビューションに興味を持っていただきありがとうございます。

## Issue の作成

- バグ報告や機能リクエストは [GitHub Issues](../../issues) から作成してください
- 既存の Issue と重複していないか確認してください
- バグ報告には再現手順を含めてください

## Pull Request

1. リポジトリをフォークしてください
2. feature ブランチを作成してください (`git checkout -b feature/your-feature`)
3. 変更をコミットしてください（[Conventional Commits](https://www.conventionalcommits.org/) 形式推奨）
4. フォーク先にプッシュしてください (`git push origin feature/your-feature`)
5. Pull Request を作成してください

### 開発環境

```bash
npm install
cp .env.example .env
# .env を編集して Firebase の設定値を入力
npm run dev
```

### コーディング規約

- TypeScript を使用してください
- Prettier によるフォーマット: `npm run format`
- コミットメッセージは Conventional Commits 形式を推奨します

### PR チェックリスト

- [ ] `npm run build` が成功する
- [ ] `npm run format:check` が通る
- [ ] 変更内容に対する説明を PR に記載している
