# 배포 가이드 (무료 호스팅)

이 사이트는 AstroWind(MIT, `LICENSE.md` 참고) 기반의 **정적 사이트**입니다. `npm run build` 결과물(`dist/`)만 올리면 되므로 서버 없이 무료 정적 호스팅에 배포할 수 있습니다.

## 지금 운영 중인 구성 (2026-12-11 확인)

- **`https://zinnote.kr` 은 Cloudflare Workers(정적 자산)에서 서비스합니다.** 2026년 11월 GitHub 계정이 일시 정지됐을 때 GitHub Pages 에서 옮겼습니다.
- 설정 파일
  - `wrangler.jsonc`: `dist/` 를 정적 자산으로 올리고, 그 앞에 `worker/index.js` 를 둡니다.
  - `worker/index.js`: 301 리디렉션(`http` → `https`, `www.zinnote.kr` → `zinnote.kr`, `/글주소/` → `/글주소`, 지운 글 → 카테고리)과 `/sitemap.xml` → `/sitemap-0.xml` 연결을 맡습니다.
  - `public/_headers`: 캐시 시간.
- 사이트 주소는 `src/config.yaml` 의 `site: 'https://zinnote.kr'`, `base: '/'`, `trailingSlash: false` 그대로 빌드합니다. canonical 과 사이트맵 주소가 여기서 나옵니다.
- 사이트맵은 `/sitemap-index.xml`(→ `/sitemap-0.xml`)이고, `public/robots.txt` 에 그 주소가 적혀 있습니다.
- 수동 배포: `npm run build` 후 `npx wrangler deploy`.

### GitHub Pages 는 운영 서버가 아닙니다

- `.github/workflows/deploy-pages.yaml` 은 아직 켜져 있어서, 기본 브랜치에 push 할 때와 매일 오전 9시 5분(한국 시간)에 GitHub Pages 로도 배포합니다.
- 다만 `https://seungzin35.github.io/homepage/` 를 열면 `zinnote.kr` 로 넘어갑니다. 방문자와 검색 엔진이 보는 것은 Cloudflare 쪽 사이트 하나입니다.
- 주의: `worker/index.js` 의 리디렉션과 `/sitemap.xml` 은 Cloudflare 에서만 동작합니다. 도메인을 다시 GitHub Pages 로 돌리면 `/글주소` 가 `/글주소/` 로 넘어가서 canonical·사이트맵 주소와 어긋납니다.

## 새로 배포한다면: Cloudflare (무료)

- 대역폭·요청 무제한, 상업적 사용 가능, 전 세계 CDN(한국 포함), 커스텀 도메인 + HTTPS 무료
- 설정
  1. https://dash.cloudflare.com → Workers & Pages → Create → **Connect to Git**
  2. 저장소 `homepage` 선택
  3. Build command: `npm run build` / Deploy command: `npx wrangler deploy`
  4. 환경 변수 `NODE_VERSION` = `22` (필요 시)
  5. 이후 push 할 때마다 자동 배포됩니다.

## 다른 무료 옵션

| 호스팅       | 설정 파일                             | 비고                                                                                                                         |
| ------------ | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Vercel       | `vercel.json` (포함됨)                | 가장 쉬움. 단, Hobby(무료) 플랜은 **비상업적 용도만** 허용 → 회사 사이트면 부적합                                            |
| Netlify      | `netlify.toml` (포함됨)               | 무료 월 대역폭/빌드 시간 한도 있음                                                                                           |
| GitHub Pages | `.github/workflows/deploy-pages.yaml` | 완전 무료, 저장소가 **public** 이어야 함(무료 계정 기준). 주소가 `https://seungzin35.github.io/homepage` 처럼 하위 경로가 됨 |

### GitHub Pages 로 배포하려면 (예전 방식)

1. 저장소 Settings → Pages → Source 를 **GitHub Actions** 로 변경
2. 기본 브랜치에 합쳐지면(Merge) 자동으로 배포되고, 매일 오전 9시 5분에도 자동 배포됩니다. 필요하면 Actions 탭 → **Deploy to GitHub Pages** → Run workflow 로 직접 실행할 수도 있습니다.
3. 워크플로가 빌드 시점에 `src/config.yaml` 의 `site`/`base` 를 Pages 주소에 맞게 자동으로 바꿉니다.
4. 이전하기 전에는 가비아 DNS 가 GitHub 을 가리켰습니다(`@` A 레코드 185.199.108~111.153, `www` CNAME `seungzin35.github.io.`). 지금은 이 구성이 아닙니다.

## 배포 전에 바꿀 것

- `src/config.yaml`
  - `site.site`: 실제 도메인 (예: `https://example.com`) — sitemap·OG 태그에 쓰임
  - `site.name`, `metadata.title`, `metadata.description`, `twitter` 항목
  - `googleSiteVerificationId`: Google Search Console 사용 시 입력
- `src/navigation.ts`: 메뉴·푸터 링크
- `src/pages/`, `src/data/post/`: 페이지와 블로그 글

## 로컬 실행

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ 생성
```
