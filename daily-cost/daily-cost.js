
const $ = (id) => document.getElementById(id);
const form = $('costs');
const sample = [650000, 420000, 85000, 45000, 95000, 60000];
const formatter = new Intl.NumberFormat(settings.locale, { maximumFractionDigits: 0 });
const won = (amount) => formatter.format(amount) + '원';
const publicUrl = settings.publicUrl || (/^https?:$/.test(location.protocol) ? new URL(location.pathname, location.href).href : '');
$('copy').hidden = !publicUrl;
$('share').hidden = !publicUrl;
// 공개 주소에서 열렸으면 앱으로 가는 링크 대신 브랜드 홈을 건다 — 앱은 아직 공개 주소가 없다.
const onPublic = location.href.startsWith(settings.publicUrl);
$('app-home').href = onPublic ? settings.brandUrl : settings.appUrl;
$('app-home').textContent = onPublic ? '어크크 스튜디오' : '← ' + settings.appName;
$('app-cta').href = onPublic ? settings.brandUrl : settings.appUrl;
$('app-cta').textContent = onPublic ? '어크크 스튜디오 홈' : settings.appName + ' 앱으로 돌아가기';
$('app-copy').textContent = onPublic ? settings.publicCopy : settings.appCopy;
$('share-url').value = publicUrl;

function input(name, label, step = '1', placeholder = '') {
  return `<label>${label}<input name="${name}" type="number" inputmode="${step === '1' ? 'numeric' : 'decimal'}" min="0" max="1000000000000" step="${step}" placeholder="${placeholder}"></label>`;
}

function renderProduct(product, index) {
  const fields = product.kind === 'duration'
    ? input('days', '사용 기간(일)', 'any', '730')
    : `${product.kind === 'quantity' ? input('volume', `전체 용량(${product.unit})`, 'any') + input('dose', `회당 사용량(${product.unit})`, 'any', String(product.example)) : ''}
      ${input('frequency', '사용 횟수', 'any', '1')}
      <label>횟수 기준<select name="period"><option value="day">하루</option><option value="week">일주일</option><option value="month">한 달</option><option value="year">일 년</option></select></label>`;
  return `<details class="product" data-product="${index}">
    <summary>${product.icon} ${product.name}</summary>
    <div class="fields">${input('price', product.kind === 'frequency' ? '1회 비용(원)' : '구매 가격(원)')}${fields}</div>
    ${product.example ? `<p class="small">회당 ${product.example}${product.unit}는 계산용 예시입니다.</p>` : ''}
  </details>`;
}

$('categories').innerHTML = categories.map(([id, title]) => {
  const items = products.map((product, index) => product.category === id ? renderProduct(product, index) : '').join('');
  return `<fieldset data-category="${id}"><legend>${title}</legend>
    ${items ? '<label>계산 방식<select name="mode"><option value="monthly">내 월 합계</option><option value="items">제품·서비스별 계산</option></select></label>' : ''}
    <div class="monthly">${input('monthly', '월 비용(원)')}</div>
    ${items ? `<div class="items" hidden>${items}</div>` : ''}
  </fieldset>`;
}).join('');

const groups = [...form.querySelectorAll('[data-category]')];

function syncModes() {
  for (const group of groups) {
    const mode = group.querySelector('[name=mode]');
    if (!mode) continue;
    const detail = mode.value === 'items';
    group.querySelector('.monthly').hidden = detail;
    group.querySelector('[name=monthly]').disabled = detail;
    group.querySelector('.items').hidden = !detail;
    for (const field of group.querySelectorAll('.items input, .items select')) field.disabled = !detail;
  }
}

function readRows() {
  return groups.map((group) => ({
    mode: group.querySelector('[name=mode]')?.value,
    monthly: group.querySelector('[name=monthly]').value,
    items: [...group.querySelectorAll('[data-product]')].map((details) => ({
      ...products[Number(details.dataset.product)],
      ...Object.fromEntries([...details.querySelectorAll('input, select')].map((field) => [field.name, field.value])),
    })),
  }));
}

let generation = 0;
let blobUrl;
let file;
let shareTitle;

function clearCard() {
  generation++;
  if (blobUrl) URL.revokeObjectURL(blobUrl);
  blobUrl = undefined;
  file = undefined;
  $('save').hidden = true;
  $('save').removeAttribute('href');
  $('share-url').hidden = true;
  $('status').textContent = '';
}

function prepareCard(character, total) {
  const current = generation;
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = character[5];
  ctx.fillRect(0, 0, 720, 900);
  ctx.fillStyle = '#fffdf4';
  // roundRect 는 사파리 16 · 크롬 99 부터 — 없으면 각진 카드로 그린다(카드가 아예 안 나오는 것보다 낫다).
  if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(36, 36, 648, 828, 40); ctx.fill(); }
  else ctx.fillRect(36, 36, 648, 828);
  ctx.fillStyle = character[5];
  ctx.beginPath();
  ctx.arc(360, 308, 135, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'center';
  function line(value, y, size, maxWidth = 610) {
    ctx.fillStyle = '#20352b';
    ctx.font = `700 ${size}px system-ui, "Malgun Gothic", sans-serif`;
    ctx.fillText(value, 360, y, maxWidth);
  }
  line('나의 하루는 얼마인가?', 112, 34);
  line(character[2], 365, 132);
  line(character[3], 505, 42);
  line(won(total), 616, 76);
  line(character[4], 688, 28);
  const address = publicUrl.replace(/^https?:\/\//, '');
  if (/^https?:/.test(publicUrl)) line(address, 805, 23);
  canvas.toBlob((blob) => {
    if (!blob || current !== generation) return;
    blobUrl = URL.createObjectURL(blob);
    file = new File([blob], 'my-daily-cost.png', { type: 'image/png' });
    $('save').href = blobUrl;
    $('save').hidden = false;
  }, 'image/png');
}

function showResult(rows, isSample = false) {
  clearCard();
  const result = calculate(rows);
  if (!result.entered) {
    $('result').hidden = true;
    $('notice').textContent = '월 비용이나 상세 항목을 하나 이상 입력해 주세요.';
    return;
  }
  $('notice').textContent = '';
  const biggest = result.breakdown.reduce((best, row, index) =>
    (row.daily ?? 0) > (result.breakdown[best].daily ?? 0) ? index : best, 0);
  const character = result.daily ? categories[biggest] : ['', '', '🐾', '하루를 살피는 고양이', '내 하루를 하나씩 발견하고 있어요.', '#e2eadd'];
  $('result-title').textContent = isSample ? '예시 결과' : '입력한 항목 기준 하루 유지비';
  const card = $('card');
  card.style.background = character[5];
  card.innerHTML = `<span aria-hidden="true">${character[2]}</span><p>${character[3]}</p><strong>${won(result.daily)}</strong><p>${character[4]}</p>`;
  $('totals').textContent = `월평균 ${won(result.monthly)} · 연 ${won(result.yearly)}`;
  $('breakdown').innerHTML = result.breakdown.map((row, index) => {
    if (row.daily === null) return '';
    const percent = result.daily ? row.daily / result.daily * 100 : 0;
    const name = categories[index][1];
    const items = row.items.map((item, itemIndex) => {
      if (!item) return '';
      const days = item.days == null ? '' : ` · 약 ${formatter.format(item.days)}일 사용`;
      return `<li>${rows[index].items[itemIndex].name} · 하루 ${won(item.daily)}${days}</li>`;
    }).join('');
    return `<div><p>${name} · ${won(row.daily)} · ${percent.toFixed(1)}%</p><meter aria-label="${name} 비용 비중" min="0" max="100" value="${percent}"></meter>${items ? `<ul>${items}</ul>` : ''}</div>`;
  }).join('');
  shareTitle = `나의 하루는 ${won(result.daily)} · 당신의 하루는 얼마인가요?`;
  $('result').hidden = false;
  $('result-title').focus();
  prepareCard(character, result.daily);
}

syncModes();
form.addEventListener('input', () => {
  syncModes();
  if (!$('result').hidden) {
    clearCard();
    $('result').hidden = true;
  }
  $('notice').textContent = '';
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const rows = readRows();
  const incomplete = rows.some((row) => row.mode === 'items' && row.items.some((item) =>
    [item.price, item.days, item.volume, item.dose, item.frequency].some((value) => value != null && value !== '')
    && !itemCost(item)));
  if (incomplete) {
    $('notice').textContent = '상세 항목의 빈 칸을 채워 주세요. 용량, 회당 사용량, 사용 기간은 0보다 커야 합니다.';
    return;
  }
  showResult(rows);
});
$('sample').onclick = () => showResult(sample.map((monthly) => ({ monthly })), true);
$('reset').onclick = () => {
  form.reset();
  syncModes();
  clearCard();
  $('result').hidden = true;
  $('notice').textContent = '입력을 초기화했습니다.';
};
$('share').onclick = async () => {
  const current = generation;
  const outcome = await shareResult(navigator, file, publicUrl, shareTitle);
  if (current === generation) $('status').textContent = outcome === 'fallback'
    ? '이미지 저장 또는 링크 복사로 공유할 수 있어요.' : '';
};
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(publicUrl);
    $('status').textContent = '공개 체험 링크를 복사했습니다.';
  } catch {
    $('share-url').hidden = false;
    $('share-url').select();
    $('status').textContent = '표시된 주소를 복사해 주세요.';
  }
};
