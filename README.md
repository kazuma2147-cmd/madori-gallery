# 施工事例ギャラリー

注文住宅の施工事例を管理・公開するギャラリーアプリです。

## 不動産情報機能（売土地管理・相場・地価）

管理画面（⚙ 管理）から以下が使えます：

- **🏞 売土地管理** … 仕入れ候補の土地情報を登録・一覧・ステータス管理。物件ページの文章やマイソク画像を貼ると、AIが所在地・価格・面積などを自動読み取りしてフォームに入力します（`ANTHROPIC_API_KEY` が必要）。
- **📈 相場・地価** … 国土交通省「不動産情報ライブラリ」の公式APIから、市区町村ごとの不動産取引価格（実売買事例）と、住所周辺の地価公示・地価調査を検索できます。

### 不動産情報ライブラリAPIキーの取得（無料）

1. [不動産情報ライブラリ API利用申請](https://www.reinfolib.mlit.go.jp/api/request/) から申請（無料・審査あり）
2. 発行されたAPIキーを環境変数 `REINFOLIB_API_KEY` に設定
   - ローカル開発: `.env` に `REINFOLIB_API_KEY=xxxx` を追加
   - 本番: Vercel の Environment Variables に追加

※ SUUMO等ポータルサイトの自動巡回（スクレイピング）は各サイトの利用規約で禁止されているため行いません。ページを人が開いてコピー＆ペーストし、AIが読み取る方式です。

## デプロイ手順

### 1. GitHubにアップロード

1. [github.com](https://github.com) でアカウント作成（無料）
2. 「New repository」でリポジトリ作成（名前例: `madori-gallery`）
3. このフォルダをアップロード

```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/あなたのID/madori-gallery.git
git push -u origin main
```

### 2. Vercelにデプロイ

1. [vercel.com](https://vercel.com) でアカウント作成（GitHubでログイン）
2. 「Add New Project」→ 作成したGitHubリポジトリを選択
3. 「Environment Variables」に以下を追加：

| 変数名 | 値 |
|--------|-----|
| `VITE_SUPABASE_URL` | `https://lmsmfuzndxaftwmwzqjl.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | SupabaseのLegacy anon key（eyJ...） |
| `VITE_ADMIN_PASSWORD` | 管理画面のパスワード（任意） |

4. 「Deploy」ボタンをクリック → 完了！

### 3. Supabase Storage の設定

1. Supabase → Storage → New bucket
2. 名前: `case-images`
3. Public bucket にチェック ✅
4. 作成後、Policies で「Allow public uploads」を設定

## ローカル開発

```bash
npm install
cp .env.example .env.local
# .env.local にSupabaseの情報を入力
npm run dev
```
