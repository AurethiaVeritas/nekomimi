[English](../ReadMe.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [简体中文](README.zh-Hans.md) | [繁體中文](README.zh-Hant.md)

# Nekomimi

セルフホスト型のASMRライブラリ兼ブラウザー音声プレーヤーです。音声を自分のサーバーに保存し、デスクトップやモバイルからコレクションを閲覧・再生できます。

![検索、コンテンツフィルター、作品カードを表示したNekomimiのライブラリ](screenshots/library.png)

## 主な機能

- ローカルフォルダーをスキャンし、RJ番号で作品を照合。
- DLsiteからメタデータを取得し、取得できない場合はASMROne、HVDBの順に参照。
- タイトル、サークル、タグ、声優、RJ番号で検索。
- 手動コレクションやタグに基づくスマートコレクションで作品を整理。
- 内蔵音声プレーヤーと再生キューで視聴。
- 独立したSFW、R-15、R-18フィルターで表示する年齢区分を選択。
- Cookie認証とローカルSQLiteデータベースでライブラリを非公開に管理。
- 英語、日本語、韓国語、簡体字中国語、繁体字中国語のインターフェースに対応。言語は「設定 → クライアント → 言語」で端末ごとに変更できます。

## その他のスクリーンショット

### 詳細検索

![サークル、タグ、声優のフィルターを備えた詳細検索](screenshots/advanced-search.png)

### 作品詳細と再生キュー

![作品詳細、音声ファイル、再生キュー](screenshots/work-details-queue.png)

### 設定

![表示、ライブラリパス、プロキシ、自動スキャンの設定](screenshots/settings.png)

## Dockerでクイックスタート（推奨）

公開イメージ `ghcr.io/aurethiaveritas/nekomimi:edge` を使用すると、サーバーとWebインターフェースをまとめて起動できます。AMD64とARM64に対応しています。必要なのはDockerだけです。イメージのビルド、Node.jsのインストール、ソースのクローン、GHCRへのログインは不要です。

Nekomimiのデータを保存するディレクトリで実行してください。`/absolute/path/to/your/library` は音声ライブラリのディレクトリに置き換えてください。

```bash
mkdir -p data cover
docker pull ghcr.io/aurethiaveritas/nekomimi:edge
docker run -d \
  --name nekomimi \
  --restart unless-stopped \
  --user "$(id -u):$(id -g)" \
  -p 3000:3000 \
  --mount type=bind,source="$PWD/data",target=/data \
  --mount type=bind,source="$PWD/cover",target=/app/cover \
  --mount type=bind,source=/absolute/path/to/your/library,target=/library,readonly \
  ghcr.io/aurethiaveritas/nekomimi:edge
```

`edge` タグは `main` ブランチのビルドに追従します。特定のリリースに固定する場合は、公開済みのバージョンタグに置き換えてください。Composeでのデプロイとイメージタグについては、[Dockerガイド（英語）](../DOCKER.md#public-github-images)をご覧ください。

**http://localhost:3000** を開きます。初回起動時は、コンテナーログからアカウント設定トークンを取得してください。

```bash
docker logs nekomimi
```

「管理者を初期化」を選び、トークンを確認してから、12文字以上のパスワードでアカウントを作成します。初期表示は英語なので、対応するボタンは **Initialize admin** です。

1. 「設定 → サーバー → スキャンパス」（**Settings → Server → Scan paths**）に `/library`（コンテナー内のパス）を追加し、保存します。
2. 「手動スキャン → 新しいファイルをスキャン」（**Manual scans → Scan new files**）を実行するか、「作品を追加」（**Add Work**）から手動でインポートします。
3. 「ホーム」（**Home**）や検索から作品を開き、音声を再生します。

データベース、設定、アカウントは `data/` に、管理対象のカバー画像は `cover/` に保存されます。両方をバックアップしてください。音声ファイルはマウントしたライブラリに残ります。

## Dockerイメージを自分でビルド（任意）

アプリケーションをカスタマイズする場合は、ソースをクローンし、リポジトリのルートで実行します。

```bash
docker build -t nekomimi-local .
```

上記の `docker run` コマンドで、`ghcr.io/aurethiaveritas/nekomimi:edge` を `nekomimi-local` に置き換えてください。データ、カバー、音声ライブラリのマウントはそのまま使用します。

## ソースからビルドして実行（任意）

**Node.js 20以上**、**npm 9以上**、ローカルに保存したソースが必要です。

```bash
npm install
npm --prefix client install
npm run build
npm start
```

**http://localhost:3000** を開き、サーバーのターミナルに表示されたアカウント設定トークンで管理者アカウントを初期化します。ソースから実行する場合は、「設定 → サーバー → スキャンパス」にホスト側の音声ディレクトリの絶対パスを指定してください。

## 開発

リポジトリのルートで、それぞれ別のターミナルから実行します。

```bash
npm run dev:server
npm run dev:client
```

**http://localhost:5173** を開きます。ViteがAPIリクエストをポート3000のサーバーに転送します。

## ストレージとデプロイ

音声ファイルは元のフォルダーに残ります。データベース、設定、認証ファイルは `data/` に、管理対象のカバー画像は `cover/` に保存されます。両方のディレクトリをバックアップしてください。既定値は `DATA_DIR`、`COVER_DIR`、`PORT` で変更できます。

Compose、ストレージの権限、環境変数、リバースプロキシの設定については、[Dockerガイド（英語）](../DOCKER.md)をご覧ください。

起動中のサーバーでは、**http://localhost:3000/api/docs** から対話形式のAPIドキュメントを利用できます。

## ドキュメント

- [HTTP APIリファレンス（英語）](../API.md)
- [Dockerデプロイガイド（英語）](../DOCKER.md)
- [テストガイド（英語）](../test/README.md)

## ライセンス

Nekomimiは [GNU Affero General Public License v3.0](../LICENSE)（AGPL-3.0-only）の下で公開されています。

## 謝辞

スクレイパーのコードを提供してくださったKikoeruに感謝します。
