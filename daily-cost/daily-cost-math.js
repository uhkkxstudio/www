const daysPerYear = 365;
const dailyFrequency = { day: 1, week: 1 / 7, month: 12 / daysPerYear, year: 1 / daysPerYear };

function number(value, minimum) {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  if (String(value).trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= minimum && parsed <= 1e12 ? parsed : null;
}

function itemCost(item) {
  const price = number(item.price, 0);
  if (price === null) return null;
  if (item.kind === 'duration') {
    const days = number(item.days, 0.001);
    return days === null ? null : { daily: price / days, days };
  }
  const frequency = number(item.frequency, 0);
  const factor = Object.prototype.hasOwnProperty.call(dailyFrequency, item.period) ? dailyFrequency[item.period] : null;
  if (frequency === null || factor === null) return null;
  const perDay = frequency * factor;
  if (item.kind === 'frequency') return { daily: price * perDay };
  const volume = number(item.volume, 0.001);
  const dose = number(item.dose, 0.001);
  if (item.kind !== 'quantity' || volume === null || dose === null) return null;
  return { daily: price / volume * dose * perDay, days: perDay ? volume / (dose * perDay) : null };
}

function calculate(rows) {
  const breakdown = rows.map((row) => {
    if (row.mode === 'items') {
      const items = row.items.map((item) => itemCost(item));
      return { items, daily: items.some(Boolean) ? items.reduce((sum, item) => sum + (item?.daily ?? 0), 0) : null };
    }
    const monthly = number(row.monthly, 0);
    return { items: [], daily: monthly === null ? null : monthly * dailyFrequency.month };
  });
  const entered = breakdown.some((row) => row.daily !== null);
  const daily = breakdown.reduce((sum, row) => sum + (row.daily ?? 0), 0);
  return { entered, daily, monthly: daily * daysPerYear / 12, yearly: daily * daysPerYear, breakdown };
}

async function shareResult(navigator, file, url, title) {
  if (!navigator.share) return 'fallback';
  try {
    // text 도 함께 — 파일이 붙으면 title 을 버리는 공유 대상이 많다.
    const payload = { title, text: title, url };
    if (file && navigator.canShare?.({ files: [file] })) payload.files = [file];
    await navigator.share(payload);
    return 'shared';
  } catch (error) {
    return error.name === 'AbortError' ? 'cancelled' : 'fallback';
  }
}

if (typeof module === 'object') module.exports = { calculate, itemCost, shareResult };
