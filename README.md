# golf_apps

複数の小さな静的アプリを、1つのGitHub Pagesサイトで公開するためのプロジェクトです。

## 現在のアプリ

- **test_app** — 方向とパワーを決めて遊ぶ2Dゴルフゲーム

## フォルダー構成

```text
docs/
├─ index.html              # アプリ一覧トップページ
├─ .nojekyll               # GitHub PagesのJekyll処理を無効化
├─ assets/
│  └─ portal.css           # トップページ用CSS
└─ apps/
   └─ test_app/
      ├─ index.html
      ├─ styles.css
      └─ game.js
```

`.github/workflows/deploy-pages.yml`は、`main`ブランチがGitHubへPushされたときに`docs/`全体をGitHub Pagesへ公開します。

## ローカルで確認する

トップページは`docs/index.html`、ゴルフゲームは`docs/apps/test_app/index.html`をブラウザで直接開いて確認できます。ビルドや開発サーバーは不要です。

## 新しいアプリを追加する

1. `docs/apps/`の下に、アプリ名のフォルダーを作ります。
2. その中へ`index.html`と必要なCSS・JavaScriptを置きます。
3. `docs/index.html`のアプリ一覧にカードとリンクを追加します。
4. ローカルで動作を確認します。
5. GitHub Desktopで変更をCommitし、公開してよければPushします。

例：

```text
docs/apps/reaction/
├─ index.html
├─ styles.css
└─ game.js
```

トップページからのリンクは`./apps/reaction/index.html`です。`index.html`まで明記すると、GitHub Pages上だけでなくローカルでファイルを直接開いた場合にも動作します。

## Gitの運用方針

- `main`は常に公開可能な完成版にします。
- 小さな文言修正は`main`で作業して構いません。
- 新アプリや大きな変更は、GitHub Desktopで作業ブランチを作ります。
- 変更内容ごとに小さくCommitします。
- 完成後に`main`へ統合し、PushするとPagesが更新されます。

推奨ブランチ名：

- `app/reaction-game`
- `feature/update-portal`
- `fix/test-app-mobile-layout`

## 検索と公開範囲

ページには`noindex`を指定していますが、通常のGitHub Pagesは公開サイトです。URLによる完全なアクセス制限ではありません。機密情報やAPIキーは配置しないでください。
