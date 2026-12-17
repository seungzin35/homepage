import { cleanSlug, getPermalink, getBlogPermalink, getAsset } from './utils/permalinks';

// 블로그 카테고리. 글 frontmatter 의 `category` 값과 이름이 같아야 합니다.
export const categories = [
  { text: '스마트폰', description: '아이폰·갤럭시, 앱 사용법과 데이터 옮기기', icon: 'tabler:device-mobile' },
  { text: '윈도우·PC', description: '윈도우 설정, 단축키, PC 관리 팁', icon: 'tabler:device-desktop' },
  { text: '오류 해결', description: '인터넷, 소리 등 자주 겪는 문제 해결법', icon: 'tabler:tool' },
  { text: '웹·블로그', description: '무료 홈페이지 만들기와 블로그 운영 노하우', icon: 'tabler:world' },
  {
    text: 'AI 활용',
    description: '클로드·ChatGPT에 쓸모 있는 스킬을 직접 설치하고 써 본 후기',
    icon: 'tabler:sparkles',
    isAi: true,
  },
  {
    text: '웹소설',
    description: '문피아에 연재 중인 웹소설의 유료화 도전기, 실제 조회수와 선호작 숫자 그대로',
    icon: 'tabler:book',
    isNovel: true,
  },
  {
    text: '업무 도구',
    description: '엑셀·CSV·SQL 변환과 급여 계산기를 직접 만들면서 정한 규칙과 계산 기준',
    icon: 'tabler:tools',
    isTool: true,
  },
  {
    text: '무협 게임',
    description: '직접 만드는 오프라인 무협 RPG의 세계관과 개발기',
    icon: 'tabler:swords',
    isGame: true,
  },
  {
    text: '삼국지 게임',
    description: '현대인이 184년 한나라 말기에 떨어져 용병이 되는 웹 RPG 「삼국지 회귀」 개발일지',
    icon: 'tabler:flag-3',
    isGame: true,
  },
].map((category) => ({ ...category, href: getPermalink(cleanSlug(category.text), 'category') }));

const itCategories = categories.filter(
  (category) => !category.isGame && !category.isAi && !category.isNovel && !category.isTool
);
const aiCategory = categories.find((category) => category.isAi);
const toolCategory = categories.find((category) => category.isTool);
export const gameCategories = categories.filter((category) => category.isGame);

export const headerData = {
  links: [
    {
      text: '블로그',
      href: getBlogPermalink(),
    },
    {
      text: 'IT 가이드',
      links: itCategories.map(({ text, href }) => ({ text, href })),
    },
    ...(aiCategory ? [{ text: aiCategory.text, href: aiCategory.href }] : []),
    // 웹소설 메뉴 자리에 미니게임 (웹소설 글과 카테고리 페이지는 그대로, 푸터에서 들어갈 수 있음)
    {
      text: '미니게임',
      href: getPermalink('/games'),
    },
    // 업무 도구: datatool.zinnote.kr 도구 모음 + 만든 이야기(블로그 글)
    ...(toolCategory
      ? [
          {
            text: '업무 도구',
            links: [
              { text: '도구 모음 바로가기 ↗', href: 'https://datatool.zinnote.kr/tools/' },
              { text: '도구 만든 이야기', href: toolCategory.href },
            ],
          },
        ]
      : []),
    {
      text: '게임 개발기',
      links: gameCategories.map(({ text, href }) => ({ text, href })),
    },
    {
      text: '소개',
      href: getPermalink('/about'),
    },
  ],
  actions: [],
};

export const footerData = {
  links: [
    {
      title: '블로그',
      links: [{ text: '전체 글', href: getBlogPermalink() }, ...categories.map(({ text, href }) => ({ text, href }))],
    },
    {
      title: '사이트',
      links: [
        { text: '미니게임', href: getPermalink('/games') },
        { text: '2027 공휴일·연휴 계산기', href: getPermalink('/holidays-2027') },
        { text: '사이트 검색', href: getPermalink('/search') },
        { text: '업무 도구 모음 ↗', href: 'https://datatool.zinnote.kr/tools/' },
        { text: '소개', href: getPermalink('/about') },
        { text: 'RSS 구독', href: getAsset('/rss.xml') },
      ],
    },
  ],
  secondaryLinks: [
    { text: '이용약관', href: getPermalink('/terms') },
    { text: '개인정보처리방침', href: getPermalink('/privacy') },
  ],
  socialLinks: [
    { ariaLabel: 'RSS', icon: 'tabler:rss', href: getAsset('/rss.xml') },
    { ariaLabel: 'Github', icon: 'tabler:brand-github', href: 'https://github.com/seungzin35' },
  ],
  footNote: `
    © ${new Date().getFullYear()} ZIN 노트
  `,
};
