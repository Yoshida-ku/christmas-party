# クリスマスパーティー教材室（現行版）

公開URL: https://yoshida-ku.github.io/christmas-party/minecraft-lessons-v5/

## 講師向け：画像・動画の登録
1. 「教材編集」から講師用アカウントでログインし、教材を開きます。
2. 表紙画像、教材画像、解答画像、解説動画、答え合わせ動画の「アップロード」で端末内のファイルを選択します。
3. アップロード完了を待ちます。既存の画像URL・YouTube URLも引き続き使用できます。
4. 教材が公開対象になっていることを確認し、「保存・全iPadに公開」を押してください。

- 画像：PNG・JPEG・WebP・GIF、動画：MP4・WebM・MOV（いずれも1ファイル50 MiB以下）。iPadではMP4（H.264映像/AAC音声）を推奨します。拡張子だけでは再生互換性を保証できません。
- Supabase Storage の lesson-media にファイル本体を保存し、教材JSONと端末内の下書きにはURLのみを登録します。既存のデータURL形式の画像も表示できます。
- 動画は自動再生せず、preload="none" を指定しています。再生開始時の通信量は動画サイズに依存します。ブラウザが先読みする場合もあります。
- ストレージは公開読み取りです。講師だけがアップロードできます。個人情報や非公開にすべき映像は登録しないでください。
- 「外す」は教材上の参照だけを外します。共有・複製済みの教材を壊さないため、Storage内のファイルは自動削除しません。
- 容量の大きな動画は事前圧縮を推奨します。通常のアップロードは失敗時に最初からやり直します。

## 教材データ・進捗
- 講師の編集内容は端末内の下書きに保存されます。公開操作でSupabaseの共有教材が更新されます。
- 生徒端末は教材一覧で15秒間隔、または画面復帰時に共有教材を確認します。
- iPad-01〜10の端末番号は端末内プロフィールです。進捗は端末ごと、ブラウザごとに保存されます。
- 達成条件の確認後に答え合わせを表示します。確認チェック後に次のSTEPへ進めます。
- 「授業リセット」は選択中の端末番号の進捗だけを初期化します。教材データを削除しません。
- JSONの書き出しは教材の参照情報のバックアップであり、Storageにあるファイル本体は含まれません。

## 開発
GitHub Pages の main ブランチの minecraft-lessons-v5/ を配信しています。
ローカル確認はフォルダ内で `python -m http.server 8000` を起動し、http://localhost:8000 を開きます。

公式資料:
- https://supabase.com/docs/guides/storage/uploads/standard-uploads
- https://supabase.com/docs/guides/storage/uploads/resumable-uploads
- https://supabase.com/docs/guides/storage/buckets/fundamentals
- https://developer.mozilla.org/ja/docs/Web/HTML/Element/video
- https://docs.github.com/ja/pages/getting-started-with-github-pages/creating-a-github-pages-site
