# 脈アリ - LINEトーク履歴解析ボット

LINEのトーク履歴をAIが分析し、関係性を診断するボットです。

## 機能

- LINEトーク履歴の.txtファイルをアップロードして解析
- AIによる関係フェーズ、温度感、次の一手の診断
- 簡単な操作で即座に分析結果を取得

## 技術スタック

- Node.js + TypeScript
- Vercel (Serverless Functions)
- LINE Messaging API / Data API
- z.ai API (OpenAI互換)

## セットアップ

### 1. 環境変数の設定

Vercelダッシュボードで以下の環境変数を設定：

- `LINE_CHANNEL_SECRET`
- `LINE_CHANNEL_ACCESS_TOKEN`
- `ZAI_API_KEY`
- `ZAI_API_BASE_URL`
- `OPENAI_API_KEY` (オプション)

### 2. デプロイ

```bash
pnpm install
pnpm run build
vercel deploy
```

### 3. LINE Developers設定

1. デプロイ後のWebhook URLを取得
2. LINE DevelopersコンソールでWebhook URLを登録
3. 検証を実行

## 開発

```bash
pnpm install
pnpm dev
```

## テスト

```bash
pnpm test
```

## ライセンス

MIT
