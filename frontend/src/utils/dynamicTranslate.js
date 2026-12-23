const CACHE_KEY = 'gr_dynamic_i18n_v2';
const loadCache = () => {
  try {
    return new Map(Object.entries(JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')));
  } catch {
    return new Map();
  }
};
const memoryCache = loadCache();
const inflight = new Map();

const persistCache = () => {
  try {
    const recent = [...memoryCache.entries()].slice(-500);
    localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(recent)));
  } catch {}
};

async function fetchWithTimeout(url, timeoutMs = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function transliterateText(text, targetLang) {
  if (!['mr', 'hi'].includes(targetLang)) return text;
  try {
    const res = await fetchWithTimeout(
      `https://inputtools.google.com/request?text=${encodeURIComponent(text)}&itc=${targetLang}-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8`
    );
    if (!res.ok) return text;
    const data = await res.json();
    if (data?.[0] === 'SUCCESS' && Array.isArray(data?.[1])) {
      return data[1].map(item => item?.[1]?.[0] || item?.[0] || '').join(' ').trim() || text;
    }
  } catch {}
  return text;
}

async function translateSentence(text, targetLang) {
  try {
    const res = await fetchWithTimeout(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`
    );
    if (!res.ok) return text;
    const data = await res.json();
    let translated = data?.[0]?.map(part => part?.[0]).join('') || text;

    // Transliterate any proper nouns (e.g., "Vijay Kamble") left in English script
    if (['mr', 'hi'].includes(targetLang)) {
      const latinChunks = translated.match(/[A-Za-z]+(?:\s+[A-Za-z]+)*/g);
      if (latinChunks) {
        for (const chunk of latinChunks) {
          const scriptText = await transliterateText(chunk, targetLang);
          translated = translated.replace(chunk, scriptText);
        }
      }
    }
    return translated || text;
  } catch {
    return text;
  }
}

export async function translateDynamic(text, targetLang, mode = 'auto') {
  if (!text || typeof text !== 'string') return text;
  const clean = text.trim();
  if (!clean || /^[\d\s₹.,:/-]+$/.test(clean)) return text;
  if (targetLang === 'en' && /^[\x00-\x7F]*$/.test(clean)) return text;

  const key = `${targetLang}:${mode}:${clean}`;
  if (memoryCache.has(key)) return memoryCache.get(key);
  if (inflight.has(key)) return inflight.get(key);

  const req = (mode === 'name' ? transliterateText(clean, targetLang) : translateSentence(clean, targetLang))
    .then(result => {
      const safeResult = result || text;
      if (safeResult !== text) {
        memoryCache.set(key, safeResult);
        persistCache();
      }
      return safeResult;
    })
    .catch(() => text)
    .finally(() => inflight.delete(key));

  inflight.set(key, req);
  return req;
}