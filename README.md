# Pocket Fairway

方向とパワーを決めて遊ぶ、依存ライブラリなしの2Dゴルフゲームです。GitHub Pagesへそのまま公開できます。

## フォルダー構成

- `docs/index.html` — 画面
- `docs/styles.css` — デザイン
- `docs/game.js` — ゲーム処理
- `.github/workflows/deploy-pages.yml` — GitHub Pages自動公開

## ローカル確認

`docs/index.html`をブラウザで直接開くだけで遊べます。ビルドや開発サーバーは不要です。

## Gitと公開の流れ

1. PC内のファイルを編集する（この時点では外部に出ない）
2. `git add`で次の記録対象を選ぶ
3. `git commit`で変更のスナップショットを作る
4. `git push`でGitHubリポジトリへ送る
5. `main`へのpushを検知したGitHub Actionsが`docs/`をGitHub Pagesへ公開する

最初は`main`ブランチ1本で運用し、大きな改修時だけ作業ブランチを使う方針です。

## GitHub Pagesの初回設定

1. GitHubで新しいリポジトリを作成し、このフォルダーをpushします。
2. リポジトリの **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選びます。
3. **Actions** タブで `Deploy golf game to GitHub Pages` が成功したら公開完了です。

URLは通常 `https://<ユーザー名>.github.io/<リポジトリ名>/` になります。

## 検索とアクセス制限

全ページに`noindex`を指定しているため、指示に従う主要検索エンジンには掲載されない設計です。ただし通常のGitHub Pagesは公開サイトであり、URLを知る人だけに技術的に限定する認証機能はありません。Publicリポジトリではソースも公開されます。

厳密な非公開が必要な場合は、次の段階でGitHub Enterprise Cloudのprivate Pages、認証付きホスティング、または共有リンクを検証するサーバー方式を比較して選びます。機密情報やAPIキーは、どの方式を選ぶまでの間も置かないでください。
