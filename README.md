# Savy - 家計簿アプリ

レシート取込・予算管理・支出分析ができる個人用家計簿アプリです。

## 技術選定

| 領域 | 選定 | 理由 |
|------|------|------|
| フロントエンド | **Next.js 16 (App Router) + React 19 + TypeScript** | SSR/Server Components で初期表示が速い。API と UI を同一リポジトリで管理でき実装が容易 |
| スタイル | **Tailwind CSS v4** | ユーティリティファーストで一貫した UI を高速に構築 |
| API | **Next.js Route Handlers** | 別バックエンド不要。将来はモバイル向けに同 API を公開可能 |
| ORM / DB | **Prisma 7 + SQLite** | 型安全・マイグレーション・ローカル開発が簡単。本番は PostgreSQL へ切替容易 |
| グラフ | **Recharts** | React との親和性が高くダッシュボード向き |

### 将来の拡張

- **認証**: Auth.js (NextAuth) でマルチユーザー化
- **DB**: `DATABASE_URL` を PostgreSQL に変更 + `@prisma/adapter-pg`
- **OCR**: 別プロバイダへ差し替え可能（`src/lib/ocr/`）
- **通知**: Web Push API、Resend 等のメール送信
- **モバイル**: 同一 API を React Native / Expo から利用

## 主な機能

- **ダッシュボード** - 月次の収支・カテゴリ別グラフ・予算進捗・アラート
- **レシート取り込み** - 画像アップロード → **WebP 圧縮** → **OCR.space** → 取引登録
- **予算設定** - カテゴリ別の月次予算
- **通知設定** - 予算アラート閾値・週次レポート・リマインダー
- **取引管理** - 収入/支出の手動登録・削除
- **カテゴリ管理** - カスタムカテゴリの追加

## セットアップ

```bash
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

ブラウザで http://localhost:3000 を開きます。

## スクリプト

| コマンド | 説明 |
|----------|------|
| `npm run dev` | 開発サーバー起動 |
| `npm run build` | 本番ビルド |
| `npm run db:migrate` | DBマイグレーション |
| `npm run db:seed` | 初期カテゴリ・通知設定の投入 |
| `npm run db:reset` | DBリセット（開発用） |

## 環境変数

`.env` に以下を設定します（`prisma init` 済み）:

```env
DATABASE_URL="file:./prisma/dev.db"
OCR_SPACE_API_KEY="取得したキー"
```

（全項目は `.env.example` を参照）

## プロジェクト構成

```
src/
  app/(app)/     # 画面（ダッシュボード、取引、レシート等）
  app/api/       # REST API
  components/    # UIコンポーネント
  lib/           # Prisma、OCR、バリデーション、集計ロジック
prisma/          # スキーマ・マイグレーション
public/uploads/  # レシート画像（WebP）
```

## レシート画像の圧縮（WebP）

アップロード時にサーバーで `sharp` により次の処理を行います。

| 項目 | 値 |
|------|-----|
| 出力形式 | **WebP**（JPEG/PNG より小さく、モダンブラウザで表示可能） |
| 最大解像度 | 1600×2400px（長辺基準、拡大なし） |
| 目標ファイルサイズ | 約 900KB 以下（超過時は品質を自動で下げる） |
| 元ファイル上限 | 15MB |

設定は `src/lib/receipt-image.ts` の `RECEIPT_IMAGE_CONFIG` で変更できます。

## OCR（OCR.space）

本番 OCR には **[OCR.space](https://ocr.space/)** の無料 API を使用しています。

| 項目 | 内容 |
|------|------|
| 無料枠 | 25,000 リクエスト/月（要 API キー登録） |
| 1日あたり | 500 リクエスト/IP（無料枠） |
| ファイル上限 | 1MB（圧縮後 WebP で収まる想定） |
| 日本語 | `language=jpn`、Engine 2 推奨 |

### セットアップ

1. https://ocr.space/ocrapi から無料 API キーを取得
2. `.env` に設定:

```env
OCR_SPACE_API_KEY="取得したキー"
```

`OCR_SPACE_API_KEY` が未設定のときはデモモード（手入力用のプレースホルダテキストのみ）で動作します。

OCR 結果から店舗名・購入日・合計金額を自動抽出し、登録フォームに初期値として入れます（精度はレシート体裁に依存します）。
