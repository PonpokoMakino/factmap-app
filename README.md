# ファクトマップ web（Phase 2・Next.js版）

中立ニュースアプリ「ファクトマップ」の本番アプリ。設計正本＝`../本番移植設計_NextJS.md`。

- 事実と評価を分けて出典つきで中立に並べる。アプリは裁定しない（地図≠領土）。
- 事実を読むこと・論点マップは**ずっと無料**（事実にペイウォールをかけない）。
- 透明性＝このコードは公開。「信じて」でなく「検証して」。

## 構成
- `/` ホーム（独立報道社数順のタイムライン・中立見出し既定）
- `/e/[slug]` 論点マップ（事実→争点→立場・検品バッジ）
- `/pricing` 料金（月150円サポーター・via計測）
- `/topics` `/about` `/legal` 静的ページ（暫定・順次React化）
- `supabase/schema.sql` DBスキーマ（Supabase SQL Editorで実行）
- データは当面 `public/data/out-*.json`（段階2でSupabaseへ移行）

## 開発
```
npm install
npm run dev -- -p 3001
```
環境変数は `.env.example` を参照（実物は `.env.local`・コミット禁止）。
