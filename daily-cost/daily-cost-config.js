const settings = {
  currency: 'KRW', locale: 'ko-KR', // 공개 체험 주소 — 브랜드 홈(www.uhkk.kr) 아래. 공유 카드·링크 복사는 늘 이 주소를 쓴다(앱 안에서 열어도).
  publicUrl: 'https://www.uhkk.kr/daily-cost/', brandUrl: 'https://www.uhkk.kr/',
  appName: '역노화', appUrl: './index.html',
  // 앱 안에서 열었을 때 / 공개 주소에서 열었을 때(앱은 아직 스토어에 없다 — 없는 설치 링크를 만들지 않는다)
  appCopy: '역노화의 기록 탭 › 비용에서 제품·시술 유지비와 실제로 쓰고 있는지를 함께 볼 수 있어요.',
  publicCopy: '이 계산기는 어크크 스튜디오의 「역노화」 앱에서 나왔어요. 앱은 사 둔 제품의 비용·사용 기록·보관 위치·유통기한을 관리합니다. 지금 출시 준비 중이에요.',
};

const categories = [
  ['home', '주거', '🦦', '집이 좋은 수달', '익숙한 공간에서 충전하는 하루.', '#dcebd6'],
  ['food', '식비', '🐿️', '맛길 탐험 다람쥐', '오늘도 맛있는 길로 돌아갑니다.', '#f9dfc4'],
  ['travel', '교통', '🐦', '길 위의 참새', '오가는 길마다 나만의 지도가 생겨요.', '#dcebf4'],
  ['subscriptions', '통신·구독', '🦉', '취향 큐레이터 부엉이', '내 취향에 맞는 채널을 찾아요.', '#e7dff6'],
  ['care', '관리·생활용품', '🐰', '루틴을 돌보는 토끼', '작은 습관으로 하루를 돌봐요.', '#f9dbe3'],
  ['other', '기타', '🦊', '일상을 만드는 여우', '정해진 틀 없이 나만의 하루를 만들어요.', '#f5e5bf'],
];

const products = [
  { name: '치약', icon: '🪥', category: 'care', kind: 'quantity', unit: 'g', example: 1 },
  { name: '샴푸', icon: '🫧', category: 'care', kind: 'quantity', unit: 'mL', example: 5 },
  { name: '세안제', icon: '🧴', category: 'care', kind: 'quantity', unit: 'mL', example: 1 },
  { name: '스마트폰', icon: '📱', category: 'other', kind: 'duration' },
  { name: '미용실', icon: '✂️', category: 'care', kind: 'frequency' },
];
