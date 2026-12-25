# クリスマスパーティー教材サイト

現在の運用サイト: https://christmas-party-design-preview.vercel.app/

- `vercel-app/`: 現行Vercel版（教材一覧、編集、共有、授業リセット）。今後の機能追加・修正はこのフォルダを対象にする。
- `minecraft-lessons-v5/`: 以前のGitHub Pages版。従来のURLやコードを維持するため、変更せず保管。

## 運用
- VercelのRoot Directoryは `vercel-app`。HTML/JavaScriptとWebP画像を配信し、`api/teacher.js` は講師用認証のVercel Function。
- Vercelプロジェクトの環境変数 `TEACHER_PASSWORD` はサーバー側の設定として管理する。値や秘密鍵をGitHubにコミットしない。
- Supabaseの `preview_lesson_catalog` と `publish_preview_lesson_catalog` が教材共有を担当する。既存の講師アカウントとlesson-mediaストレージを使用する。学習進捗はブラウザ内保存。
- 初回のみ、最新の教材がある端末から講師ログインして全iPadに共有する。以降の保存・削除は共有教材に反映される。
- 授業リセットは選択中の端末の進捗だけを対象にする。教材の削除とは別の操作。

## 参考
- [Vercel GitHub連携](https://vercel.com/docs/git/vercel-for-github)
- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
