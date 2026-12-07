[English](../ReadMe.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [简体中文](README.zh-Hans.md) | [繁體中文](README.zh-Hant.md)

# Nekomimi

직접 호스팅하는 ASMR 라이브러리이자 브라우저 기반 오디오 플레이어입니다. 오디오를 자신의 서버에 보관하고 데스크톱이나 모바일에서 컬렉션을 탐색하고 감상할 수 있습니다.

![검색, 콘텐츠 필터, 작품 카드가 표시된 Nekomimi 라이브러리](screenshots/library.png)

## 주요 기능

- 로컬 폴더를 스캔하고 RJ 번호로 작품을 식별합니다.
- DLsite에서 메타데이터를 가져오며, 실패하면 ASMROne, HVDB 순으로 조회합니다.
- 제목, 서클, 태그, 성우 또는 RJ 번호로 검색합니다.
- 수동 컬렉션이나 태그 기반 스마트 컬렉션으로 작품을 정리합니다.
- 내장 오디오 플레이어와 재생 대기열로 감상합니다.
- 독립적인 SFW, R-15, R-18 필터로 표시할 연령 등급을 선택합니다.
- 쿠키 기반 로그인과 로컬 SQLite 데이터베이스로 라이브러리를 비공개로 관리합니다.
- 영어, 일본어, 한국어, 중국어 간체 및 번체 인터페이스를 지원합니다. **설정 → 클라이언트 → 언어**에서 기기별로 언어를 선택할 수 있습니다.

## 더 많은 스크린샷

### 상세 검색

![서클, 태그, 성우 필터가 있는 상세 검색](screenshots/advanced-search.png)

### 작품 상세 및 재생 대기열

![작품 상세, 오디오 파일, 재생 대기열](screenshots/work-details-queue.png)

### 설정

![화면 표시, 라이브러리 경로, 프록시, 자동 스캔 설정](screenshots/settings.png)

## Docker로 빠르게 시작하기 (권장)

공개 이미지 `ghcr.io/aurethiaveritas/nekomimi:edge`로 서버와 웹 인터페이스를 함께 실행할 수 있습니다. AMD64와 ARM64를 지원하며 Docker만 있으면 됩니다. 이미지 빌드, Node.js 설치, 소스 복제, GHCR 로그인은 필요하지 않습니다.

Nekomimi 데이터를 저장할 디렉터리에서 다음 명령을 실행하세요. `/absolute/path/to/your/library`를 미디어 디렉터리 경로로 바꾸세요.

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

`edge` 태그는 `main` 브랜치의 빌드를 따릅니다. 특정 릴리스로 고정하려면 게시된 버전 태그로 바꾸세요. Compose 배포와 이미지 태그는 [Docker 가이드 (영어)](../DOCKER.md#public-github-images)를 참고하세요.

**http://localhost:3000**을 여세요. 처음 실행할 때 컨테이너 로그에서 계정 설정 토큰을 확인하세요.

```bash
docker logs nekomimi
```

**관리자 초기화**를 선택하고 토큰을 확인한 뒤 12자 이상의 비밀번호로 계정을 만드세요. 초기 화면은 영어이므로 해당 버튼은 **Initialize admin**입니다.

1. **Settings → Client → Language**에서 **한국어**를 선택하세요. 언어 설정은 현재 기기에만 적용됩니다.
2. **설정 → 서버 → 스캔 경로**에 `/library` (컨테이너 내부 경로)를 추가하고 저장하세요.
3. **수동 스캔 → 새 파일 스캔**을 실행하거나 **작품 추가**에서 작품을 직접 가져오세요.
4. **홈**이나 검색에서 작품을 열고 오디오를 재생하세요.

데이터베이스, 설정, 계정은 `data/`에, 관리 중인 표지 이미지는 `cover/`에 저장됩니다. 두 디렉터리를 모두 백업하세요. 오디오는 마운트한 라이브러리에 그대로 남습니다.

## Docker 이미지 직접 빌드하기 (선택 사항)

애플리케이션을 수정하려면 소스를 복제한 뒤 저장소 루트에서 실행하세요.

```bash
docker build -t nekomimi-local .
```

위의 `docker run` 명령에서 `ghcr.io/aurethiaveritas/nekomimi:edge`를 `nekomimi-local`로 바꾸세요. 데이터, 표지, 미디어 마운트는 그대로 유지하세요.

## 소스에서 빌드하고 실행하기 (선택 사항)

**Node.js 20 이상**, **npm 9 이상**, 로컬 프로젝트 소스가 필요합니다.

```bash
npm install
npm --prefix client install
npm run build
npm start
```

**http://localhost:3000**을 열고 서버 터미널에 표시된 계정 설정 토큰으로 관리자 계정을 초기화하세요. 소스에서 실행할 때는 **설정 → 서버 → 스캔 경로**에 호스트의 미디어 디렉터리 절대 경로를 지정하세요.

## 개발

프로젝트 루트에서 별도의 터미널로 각각 실행하세요.

```bash
npm run dev:server
npm run dev:client
```

**http://localhost:5173**을 여세요. Vite가 API 요청을 포트 3000의 서버로 전달합니다.

## 저장소 및 배포

오디오 파일은 원래 폴더에 그대로 남습니다. Nekomimi는 데이터베이스, 설정, 인증 파일을 `data/`에, 관리 중인 표지 이미지를 `cover/`에 저장합니다. 두 디렉터리를 모두 백업하세요. `DATA_DIR`, `COVER_DIR`, `PORT`로 기본값을 변경할 수 있습니다.

Compose, 저장소 권한, 환경 변수, 리버스 프록시 설정은 [Docker 가이드 (영어)](../DOCKER.md)를 참고하세요.

실행 중인 서버의 **http://localhost:3000/api/docs**에서 대화형 API 문서를 볼 수 있습니다.

## 문서

- [HTTP API 참조 (영어)](../API.md)
- [Docker 배포 (영어)](../DOCKER.md)
- [테스트 가이드 (영어)](../test/README.md)

## 라이선스

Nekomimi는 [GNU Affero General Public License v3.0](../LICENSE) (AGPL-3.0-only)에 따라 배포됩니다.

## 감사의 말

스크레이퍼 코드를 제공해 주신 Kikoeru에게 감사드립니다.
