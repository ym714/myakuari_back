# 脈アリ Phase 1 設計書

**~ LINEトーク履歴解析ボット（PoC）~**

作成日: 2025-03-06

## 1. プロジェクト概要

### 目的
LINEのトーク履歴（.txt）をAIに解析させ、「愛着形成モデル」に基づいた関係フェーズや次の一手を高精度に出力できるかを最速で検証する。

### スコープ
**対象機能:**
- LINE公式アカウントでの「ファイル（.txt）」受信
- LINE Data API経由でのファイルダウンロードとテキスト抽出
- AI APIによるプロンプトベースの文脈解析
- LINEへのテキストメッセージ返信

**対象外機能:**
- データベース連携
- リッチメニューやFlex Message等のUI構築
- 画像（スクショ）の解析
- テキスト直打ちへの対応（.txtファイルのみ）

---

## 2. 技術スタック

- **ランタイム:** Node.js
- **言語:** TypeScript
- **パッケージマネージャー:** pnpm
- **デプロイ先:** Vercel
- **AI API:** z.ai（OpenAI互換）→ 最後にOpenAI APIに切り替え
- **エラー処理:** 簡易的なエラーメッセージ
- **環境変数:** Vercel環境変数で管理
- **ログ:** コンソールログ
- **テスト:** 統合テスト含む
- **テストフレームワーク:** Vitest
- **Linter/Formatter:** ESLint + Prettier

---

## 3. システムアーキテクチャ

### 3.1 全体構成
Vercel Serverless Functionsを使用した3層構成：

1. **Webhook Layer** - LINE Messaging APIからのイベントを受け取る
2. **Service Layer** - ファイル処理、AI API呼び出し、LINE返信を行う
3. **AI Layer** - z.ai（OpenAI互換）を使用したテキスト解析

### 3.2 ディレクトリ構造
```
/
├── api/
│   └── webhook.ts                 # Vercel Serverless Function (LINE Webhook)
├── src/
│   ├── services/
│   │   ├── line.service.ts        # LINE Data API操作
│   │   ├── ai.service.ts          # z.ai API操作
│   │   └── parser.service.ts      # LINEテキストファイルのパース
│   ├── prompts/
│   │   └── analysis.prompt.ts     # AIプロンプト定義
│   ├── types/
│   │   └── index.ts               # TypeScript型定義
│   └── utils/
│       ├── env.ts                 # 環境変数バリデーション
│       └── logger.ts              # ログ出力
├── tests/
│   ├── unit/                      # 単体テスト
│   └── integration/               # 統合テスト
├── .eslintrc.json
├── .prettierrc
├── vitest.config.ts
├── tsconfig.json
└── package.json
```

---

## 4. データフロー

### 4.1 LINE Webhook受信
```
LINE Platform → Vercel (/api/webhook)
├─ イベント検証 (LINE Signature)
├─ イベントタイプチェック (message && file)
└─ .txtファイルチェック
```

### 4.2 ファイル取得
```
LINE Data API
├─ messageIdからバイナリデータを取得
├─ UTF-8デコード
└─ テキスト抽出
```

### 4.3 AI解析
```
z.ai API (OpenAI互換)
├─ システムプロンプト + テキストデータ
├─ GPT-4o互換モデルで解析
└─ 結果（JSONまたはテキスト）を取得
```

### 4.4 LINE返信
```
LINE Messaging API
├─ replyTokenを使用
└─ 解析結果をテキストメッセージで返信
```

### 4.5 エッジケース対応
- **ファイルサイズ制限:** 10MBを超える場合はエラー返信
- **非テキストファイル:** .txt以外の場合はエラー返信
- **APIタイムアウト:** 60秒以内に応答できない場合は処理中断

---

## 5. エラーハンドリング

### 5.1 エラーカテゴリー

#### バリデーションエラー
- LINE Signature検証失敗 → 400 Bad Request
- 非テキストファイル受信 → ユーザーに「テキストファイルのみ対応しています」を返信
- ファイルサイズ超過（10MB） → ユーザーに「ファイルが大きすぎます」を返信

#### 外部APIエラー
- LINE Data API失敗 → ユーザーに「ファイルの取得に失敗しました」を返信
- z.ai API失敗 → ユーザーに「解析に失敗しました。もう一度お試しください」を返信
- LINE Messaging API返信失敗 → ログに出力（ユーザーへの通知不可）

#### システムエラー
- 予期しない例外 → ユーザーに「エラーが発生しました」を返信 + 詳細ログ出力

### 5.2 エラー応答形式
全てのエラーはLINEへのテキスト返信として統一：
- 開発環境: スタックトレースをログに出力
- 本番環境: 簡易的なメッセージのみ

---

## 6. テスト戦略

### 6.1 単体テスト
- LINEテキストパーサーのテスト（各種フォーマット対応）
- プロンプト生成ロジックのテスト
- 環境変数バリデーションのテスト

### 6.2 統合テスト
- Webhookエンドポイントのテスト
- LINE Data APIモックを使用したファイル取得テスト
- AI APIモックを使用した解析処理テスト
- エラーハンドリングのテスト

### 6.3 テストフレームワーク
- **Vitest** - 高速なTypeScript対応テストフレームワーク
- **msw** - APIモック用ライブラリ（統合テスト用）

---

## 7. セキュリティ

### 7.1 環境変数
以下の環境変数をVercelで管理：
- `LINE_CHANNEL_SECRET` - LINEチャネルシークレット
- `LINE_CHANNEL_ACCESS_TOKEN` - LINEチャネルアクセストークン
- `ZAI_API_KEY` - z.ai APIキー
- `ZAI_API_BASE_URL` - z.ai APIベースURL
- `OPENAI_API_KEY` - OpenAI APIキー（切り替え用）

### 7.2 セキュリティ対策
- LINE Signature検証によるWebhookの真正性確認
- APIキーは環境変数のみで管理、コードには含めない
- ファイルサイズ制限によるDoS対策

---

## 8. デプロイ

### 8.1 デプロイ先
- **Vercel** - Serverless Functionsとしてデプロイ

### 8.2 デプロイ手順
1. GitHubリポジトリにVercelを連携
2. Vercelダッシュボードで環境変数を設定
3. 自動デプロイ完了後、Webhook URLをLINE Developersコンソールに登録

---

## 9. プロンプト設計

### 9.1 システムプロンプトの要件
- LINEのテキストエクスポート形式（タブ区切り）を理解させる
- タイムスタンプのメタデータを重視して愛着スタイルを判定
- 余計な挨拶を省き、結果のみを出力

### 9.2 出力形式
ユーザーにそのまま返信できる形式：
- 現在の関係フェーズ
- 温度感
- 次の一手
- NG行動

---

## 10. 次のステップ

1. プロジェクト初期化（pnpm init、TypeScript設定）
2. ライブラリインストール
3. 各サービスの実装
4. テスト実装
5. Vercelデプロイ
6. LINE Developers設定
7. 動作検証
