[English](../ReadMe.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [简体中文](README.zh-Hans.md) | [繁體中文](README.zh-Hant.md)

# Nekomimi

可自托管的 ASMR 媒体库和浏览器音频播放器。将音频保存在自己的服务器上，通过桌面或移动设备浏览收藏并收听。

![Nekomimi 媒体库，包含搜索、内容筛选和作品卡片](screenshots/library.png)

## 功能

- 扫描本地文件夹，通过 RJ 编号匹配作品。
- 从 DLsite 导入元数据，无法获取时依次回退到 ASMROne 和 HVDB。
- 按标题、社团、标签、声优或 RJ 编号搜索。
- 通过手动收藏集或基于标签的智能收藏集整理作品。
- 使用内置音频播放器和播放队列收听。
- 通过独立的 SFW、R-15 和 R-18 筛选条件选择显示的年龄分级。
- 使用 Cookie 登录和本地 SQLite 数据库，保持媒体库私密。
- 界面支持英语、日语、韩语、简体中文和繁体中文，可在「设置 → 客户端 → 语言」中为当前设备切换。

## 更多截图

### 高级搜索

![支持社团、标签和声优筛选的高级搜索](screenshots/advanced-search.png)

### 作品详情和播放队列

![作品详情、音频文件和播放队列](screenshots/work-details-queue.png)

### 设置

![外观、媒体库路径、代理和自动扫描设置](screenshots/settings.png)

## 使用 Docker 快速开始（推荐）

使用公开镜像 `ghcr.io/aurethiaveritas/nekomimi:edge`，同时运行服务器和 Web 界面。支持 AMD64 和 ARM64。只需安装 Docker，无需构建镜像、安装 Node.js、克隆源码或登录 GHCR。

在准备存放 Nekomimi 数据的目录中运行以下命令。将 `/absolute/path/to/your/library` 替换为你的媒体库目录：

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

`edge` 标签跟随 `main` 分支的构建。若要固定版本，请替换为已发布的版本标签。有关 Compose 部署和镜像标签，请参阅 [Docker 指南（英语）](../DOCKER.md#public-github-images)。

打开 **http://localhost:3000**。首次启动时，从容器日志中获取账户设置令牌：

```bash
docker logs nekomimi
```

选择「初始化管理员」，验证令牌，然后创建账户，密码至少为 12 个字符。初始界面使用英语，对应按钮为 **Initialize admin**。

1. 打开「设置 → 服务器 → 扫描路径」（**Settings → Server → Scan paths**），添加 `/library`（容器内的路径）并保存。
2. 执行「手动扫描 → 扫描新文件」（**Manual scans → Scan new files**），或使用「添加作品」（**Add Work**）手动导入。
3. 在「首页」（**Home**）或搜索中浏览作品，打开作品即可播放音频。

数据库、设置和账户保存在 `data/` 中，托管封面保存在 `cover/` 中。请备份这两个目录。音频仍保留在挂载的媒体库中。

## 自行构建 Docker 镜像（可选）

如需自定义应用，请克隆源码，然后在仓库根目录运行：

```bash
docker build -t nekomimi-local .
```

使用上面的 `docker run` 命令，将 `ghcr.io/aurethiaveritas/nekomimi:edge` 替换为 `nekomimi-local`。保留数据、封面和媒体库的挂载配置。

## 从源码构建和运行（可选）

需要 **Node.js 20 或更高版本**、**npm 9 或更高版本**，以及项目源码的本地副本。

```bash
npm install
npm --prefix client install
npm run build
npm start
```

打开 **http://localhost:3000**，使用服务器终端输出的账户设置令牌初始化管理员账户。从源码运行时，请在「设置 → 服务器 → 扫描路径」中填写媒体目录在主机上的绝对路径。

## 开发

在仓库根目录中，使用两个独立终端分别运行：

```bash
npm run dev:server
npm run dev:client
```

打开 **http://localhost:5173**；Vite 会将 API 请求转发到端口 3000 上的服务器。

## 存储和部署

音频文件保留在原始文件夹中。Nekomimi 将数据库、设置和认证文件存放在 `data/` 中，将托管封面存放在 `cover/` 中。请备份这两个目录。可通过 `DATA_DIR`、`COVER_DIR` 和 `PORT` 覆盖默认配置。

有关 Compose、存储权限、环境变量和反向代理配置，请参阅 [Docker 指南（英语）](../DOCKER.md)。

服务器运行时，可通过 **http://localhost:3000/api/docs** 访问交互式 API 文档。

## 文档

- [HTTP API 参考（英语）](../API.md)
- [Docker 部署指南（英语）](../DOCKER.md)
- [测试指南（英语）](../test/README.md)

## 许可证

Nekomimi 使用 [GNU Affero General Public License v3.0](../LICENSE)（AGPL-3.0-only）许可证。

## 致谢

感谢 Kikoeru 提供的抓取代码。
