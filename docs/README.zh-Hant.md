[English](../ReadMe.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [简体中文](README.zh-Hans.md) | [繁體中文](README.zh-Hant.md)

# Nekomimi

可自行架設的 ASMR 媒體庫與瀏覽器音訊播放器。將音訊保存在自己的伺服器上，透過桌面或行動裝置瀏覽收藏並聆聽。

![Nekomimi 媒體庫，包含搜尋、內容篩選與作品卡片](screenshots/library.png)

## 功能

- 掃描本機資料夾，透過 RJ 編號比對作品。
- 從 DLsite 匯入中繼資料，無法取得時依序改用 ASMROne 與 HVDB。
- 依標題、社團、標籤、聲優或 RJ 編號搜尋。
- 透過手動收藏集或依據標籤的智慧收藏集整理作品。
- 使用內建音訊播放器與播放佇列聆聽。
- 透過獨立的 SFW、R-15 與 R-18 篩選條件選擇顯示的年齡分級。
- 使用 Cookie 登入與本機 SQLite 資料庫，維持媒體庫私密性。
- 介面支援英語、日語、韓語、簡體中文與繁體中文，可在「設定 → 用戶端 → 語言」中為目前裝置切換。

## 更多截圖

### 進階搜尋

![支援社團、標籤與聲優篩選的進階搜尋](screenshots/advanced-search.png)

### 作品詳情與播放佇列

![作品詳情、音訊檔案與播放佇列](screenshots/work-details-queue.png)

### 設定

![外觀、媒體庫路徑、代理與自動掃描設定](screenshots/settings.png)

## 使用 Docker 快速開始（建議）

使用公開映像檔 `ghcr.io/aurethiaveritas/nekomimi:edge`，同時執行伺服器與 Web 介面。支援 AMD64 與 ARM64。只需安裝 Docker，無需建置映像檔、安裝 Node.js、複製原始碼或登入 GHCR。

在準備存放 Nekomimi 資料的目錄中執行以下命令。將 `/absolute/path/to/your/library` 替換為你的媒體庫目錄：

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

`edge` 標籤會隨 `main` 分支的建置更新。若要固定版本，請替換為已發佈的版本標籤。有關 Compose 部署與映像檔標籤，請參閱 [Docker 指南（英語）](../DOCKER.md#public-github-images)。

開啟 **http://localhost:3000**。首次啟動時，從容器記錄中取得帳戶設定權杖：

```bash
docker logs nekomimi
```

選擇「初始化管理員」，驗證權杖，然後建立帳戶，密碼至少須有 12 個字元。初始介面使用英語，對應按鈕為 **Initialize admin**。

1. 開啟「設定 → 伺服器 → 掃描路徑」（**Settings → Server → Scan paths**），新增 `/library`（容器內的路徑）並儲存。
2. 執行「手動掃描 → 掃描新檔案」（**Manual scans → Scan new files**），或使用「新增作品」（**Add Work**）手動匯入。
3. 在「首頁」（**Home**）或搜尋中瀏覽作品，開啟作品即可播放音訊。

資料庫、設定與帳戶儲存在 `data/` 中，受管理的封面儲存在 `cover/` 中。請備份這兩個目錄。音訊仍保留在掛載的媒體庫中。

## 自行建置 Docker 映像檔（選用）

如需自訂應用程式，請複製原始碼，然後在儲存庫根目錄執行：

```bash
docker build -t nekomimi-local .
```

使用上面的 `docker run` 命令，將 `ghcr.io/aurethiaveritas/nekomimi:edge` 替換為 `nekomimi-local`。保留資料、封面與媒體庫的掛載設定。

## 從原始碼建置與執行（選用）

需要 **Node.js 20 或更新版本**、**npm 9 或更新版本**，以及專案原始碼的本機副本。

```bash
npm install
npm --prefix client install
npm run build
npm start
```

開啟 **http://localhost:3000**，使用伺服器終端機輸出的帳戶設定權杖初始化管理員帳戶。從原始碼執行時，請在「設定 → 伺服器 → 掃描路徑」中填寫媒體目錄在主機上的絕對路徑。

## 開發

在儲存庫根目錄中，使用兩個獨立終端機分別執行：

```bash
npm run dev:server
npm run dev:client
```

開啟 **http://localhost:5173**；Vite 會將 API 請求轉送至連接埠 3000 上的伺服器。

## 儲存與部署

音訊檔案保留在原始資料夾中。Nekomimi 將資料庫、設定與驗證檔案存放在 `data/` 中，將受管理的封面存放在 `cover/` 中。請備份這兩個目錄。可透過 `DATA_DIR`、`COVER_DIR` 與 `PORT` 覆寫預設設定。

有關 Compose、儲存權限、環境變數與反向代理設定，請參閱 [Docker 指南（英語）](../DOCKER.md)。

伺服器執行時，可透過 **http://localhost:3000/api/docs** 存取互動式 API 文件。

## 文件

- [HTTP API 參考（英語）](../API.md)
- [Docker 部署指南（英語）](../DOCKER.md)
- [測試指南（英語）](../test/README.md)

## 授權條款

Nekomimi 採用 [GNU Affero General Public License v3.0](../LICENSE)（AGPL-3.0-only）授權條款。

## 致謝

感謝 Kikoeru 提供的擷取程式碼。
