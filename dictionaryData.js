// src/dictionaryData.js

let cachedDictionary = null;

function normalizeArabic(text = '') {
  return String(text)
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[إأآا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();
}

function extractEntries(source) {
  const results = [];

  function walk(node) {
    if (!node) return;

    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }

    if (typeof node === 'object') {
      const word = node.word ?? node.term ?? node.lemma ?? node.title ?? node.name;
      const rawMeaning =
        node.meaning ??
        node.definition ??
        node.definitions ??
        node.desc ??
        node.description ??
        node.maana;

      if (typeof word === 'string' && word.trim()) {
        const meaning = Array.isArray(rawMeaning)
          ? rawMeaning.join(' — ')
          : rawMeaning != null
          ? String(rawMeaning)
          : '';

        results.push({
          ...node,
          word: word.trim(),
          meaning,
          root: node.root ?? node.stem ?? node.jathr ?? '',
          antonym: node.antonym ?? node.opposite ?? node.did ?? '',
          example: Array.isArray(node.example)
            ? node.example.join(' / ')
            : (node.example ?? node.examples ?? node.mithal ?? '')
        });
        return;
      }

      for (const val of Object.values(node)) {
        walk(val);
      }
    }
  }

  walk(source);
  return results;
}

function parseRawText(text) {
  const entries = [];
  if (!text || typeof text !== 'string') return entries;
  if (text.trim().startsWith('<!doctype') || text.trim().startsWith('<html')) return entries;

  // 1) قراءة سطور JSONL سطر بسطر بأمان
  const jsonlItems = [];
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('//') || line.startsWith('#')) continue;
    const clean = line.endsWith(',') ? line.slice(0, -1).trim() : line;
    try {
      const obj = JSON.parse(clean);
      if (obj && typeof obj === 'object') jsonlItems.push(obj);
    } catch {
      // تجاهل الأسطر غير الـ JSON
    }
  }
  if (jsonlItems.length > 0) {
    entries.push(...extractEntries(jsonlItems));
  }

  // 2) استخراج كائنات { ... } لو الملف يحتوي على مصفوفة أو كود JS
  const objectMatches = text.match(/\{[^{}]*\}/g) || [];
  const jsObjects = [];
  for (const block of objectMatches) {
    try {
      const jsonLike = block
        .replace(/,\s*}/g, '}')
        .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
        .replace(/'([^']*)'/g, '"$1"');
      const parsedObj = JSON.parse(jsonLike);
      if (parsedObj && typeof parsedObj === 'object') {
        jsObjects.push(parsedObj);
      }
    } catch {
      // تجاهل الكتل غير المتوافقة
    }
  }
  if (jsObjects.length > 0) {
    entries.push(...extractEntries(jsObjects));
  }

  return entries;
}

export async function loadDictionaryData() {
  if (cachedDictionary) {
    return cachedDictionary;
  }

  let allEntries = [];

  // 1) قراءة كل ملفات .jsonl و .txt داخل src/dictionaries/ كنص خام (?raw)
  const rawDictFiles = import.meta.glob('./dictionaries/*.{jsonl,txt}', {
    query: '?raw',
    import: 'default',
    eager: true
  });

  for (const [path, rawContent] of Object.entries(rawDictFiles)) {
    const parsedFromFile = parseRawText(rawContent);
    console.log(`الملف ${path}: تم استخراج ${parsedFromFile.length} كلمة`);
    allEntries.push(...parsedFromFile);
  }

  // 2) قراءة ملفات .json و .js داخل src/dictionaries/ تلقائياً
  const structuredDictFiles = import.meta.glob('./dictionaries/*.{js,json}', {
    eager: true
  });

  for (const [path, mod] of Object.entries(structuredDictFiles)) {
    const data = mod?.default ?? mod;
    const parsedFromFile =
      typeof data === 'string' ? parseRawText(data) : extractEntries(data);
    console.log(`الملف ${path}: تم استخراج ${parsedFromFile.length} كلمة`);
    allEntries.push(...parsedFromFile);
  }

  // إزالة التكرار بناءً على الكلمة الموحدة
  const uniqueMap = new Map();
  for (const item of allEntries) {
    const key = normalizeArabic(item.word);
    if (key && !uniqueMap.has(key)) {
      uniqueMap.set(key, item);
    }
  }

  cachedDictionary = Array.from(uniqueMap.values());
  console.log('إجمالي كلمات القاموس بعد دمج كل الملفات:', cachedDictionary.length);
  return cachedDictionary;
}

export async function searchDictionary(query) {
  const words = await loadDictionaryData();
  const cleanQuery = (query || '').trim();
  const normQuery = normalizeArabic(cleanQuery);

  if (!cleanQuery) return [];

  const exact = words.filter(
    (item) => item.word === cleanQuery || normalizeArabic(item.word) === normQuery
  );
  if (exact.length > 0) return exact;

  const partial = words.filter((item) => normalizeArabic(item.word).includes(normQuery));
  if (partial.length > 0) return partial;

  return words.filter((item) => JSON.stringify(item).includes(cleanQuery));
}