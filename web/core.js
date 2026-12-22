// Shared learning model. Dates on disk use ISO 8601 for 1.4 interoperability.
const norm = (s) =>
  s
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const defaults = {
  meaningLanguage: "english",
  target: "tr",
  rotationInterval: 115,
  prioritizeDue: true,
  dailyGoal: 10,
  deckMode: "mixed",
};
const library = (w) => w.inMyLibrary ?? !w.collection;
const included = (w, deck) =>
  deck === "mixed" ||
  (deck === "personal"
    ? library(w)
    : deck === "favorites"
      ? w.favorite
      : w.collection === deck);
const duration = (p) =>
  p.rotationInterval > 100 ? p.rotationInterval - 100 : p.rotationInterval * 60;
const day = (d) => new Date(d).toDateString();
const fresh = () => ({
  schemaVersion: 1,
  words: [],
  preferences: { ...defaults },
  reviewEvents: [],
});
function prepare(raw, bank) {
  const d = structuredClone(raw);
  if (
    d.schemaVersion !== 1 ||
    !Array.isArray(d.words) ||
    !Array.isArray(d.reviewEvents) ||
    !d.preferences ||
    d.words.length > 20000 ||
    d.reviewEvents.length > 100000
  )
    throw Error("Invalid backup");
  const p = (d.preferences = { ...defaults, ...d.preferences });
  if (p.meaningLanguage === "turkish") p.meaningLanguage = "translated";
  if (
    !["english", "translated", "both"].includes(p.meaningLanguage) ||
    !["mixed", "personal", "everyday", "academic"].includes(p.deckMode) ||
    ![105, 110, 115, 130, 1, 3, 6, 12, 24].includes(p.rotationInterval) ||
    !Number.isInteger(p.dailyGoal) ||
    p.dailyGoal < 1 ||
    p.dailyGoal > 100 ||
    !/^[a-zA-Z]{2,3}([-_][A-Za-z0-9]+)*$/.test(p.target)
  )
    throw Error("Invalid preferences");
  const byTerm = new Map(),
    ids = new Set();
  for (const w of d.words) {
    if (
      !w.id ||
      typeof w.id !== "string" ||
      !w.term?.trim() ||
      w.term.length > 150 ||
      ids.has(w.id) ||
      byTerm.has(norm(w.term)) ||
      !Number.isFinite(Date.parse(w.nextReview)) ||
      !Number.isInteger(w.reviewCount) ||
      w.reviewCount < 0 ||
      !Number.isInteger(w.intervalDays) ||
      w.intervalDays < 0 ||
      w.intervalDays > 60
    )
      throw Error("Invalid or duplicate word");
    for (const k of [
      "englishMeaning",
      "turkishMeaning",
      "example",
      "synonyms",
      "source",
      "phonetic",
      "partOfSpeech",
    ])
      if (typeof (w[k] ?? "") !== "string") throw Error("Invalid fields");
    if (
      !w.englishMeaning &&
      !w.turkishMeaning &&
      !Object.keys(w.translations || {}).length
    )
      throw Error("Empty definition");
    if (
      [w.translations, w.engines].some(
        (m) =>
          m != null &&
          (typeof m !== "object" ||
            Array.isArray(m) ||
            Object.values(m).some((t) => typeof t !== "string")),
      )
    )
      throw Error("Invalid translation");
    byTerm.set(norm(w.term), w);
    ids.add(w.id);
  }
  for (const e of d.reviewEvents)
    if (!Number.isFinite(Date.parse(e.date)) || !e.wordID)
      throw Error("Invalid history");
  bank.forEach((b, i) => {
    const w = byTerm.get(norm(b.term));
    if (w) {
      w.inMyLibrary = library(w);
      w.collection = b.collection;
      if (raw.catalogVersion !== 2) {
        w.englishMeaning ||= b.englishMeaning;
        w.turkishMeaning ||= b.turkishMeaning;
      }
      return;
    }
    if (ids.has(b.id)) throw Error("Word ID conflict");
    d.words.push({
      ...b,
      source: b.source || "Lexirill",
      inMyLibrary: false,
      reviewCount: 0,
      intervalDays: 0,
      createdAt: new Date(1700000000000 + i * 1000).toISOString(),
      nextReview: new Date(0).toISOString(),
    });
  });
  d.catalogVersion = 2;
  return d;
}
function trans(w, t) {
  return (
    w.translations?.[t] ||
    (t.split("-")[0] === "tr" ? w.turkishMeaning : "") ||
    ""
  );
}
function meaning(w, p) {
  const e = w.englishMeaning,
    t = trans(w, p.target);
  return p.meaningLanguage === "both"
    ? [e, t].filter(Boolean).join(" · ")
    : p.meaningLanguage === "translated"
      ? t || e
      : e || t;
}
function queue(d, now = Date.now()) {
  const rank = (w) => (w.reviewCount ? 0 : library(w) ? 1 : 2);
  return d.words
    .filter(
      (w) =>
        included(w, d.preferences.deckMode) &&
        meaning(w, d.preferences) &&
        Date.parse(w.nextReview) <= now,
    )
    .sort(
      (a, b) =>
        rank(a) - rank(b) ||
        Date.parse(a.nextReview) - Date.parse(b.nextReview),
    );
}
function grade(d, w, g, now = new Date()) {
  let n = w.intervalDays;
  w.intervalDays =
    g === "again"
      ? 0
      : g === "hard"
        ? 1
        : Math.min(60, n === 0 ? 1 : n === 1 ? 3 : n * 2);
  w.reviewCount++;
  w.lastReviewed = now.toISOString();
  let next = new Date(now);
  if (g === "again") next.setTime(+now + 600000);
  else next.setDate(next.getDate() + w.intervalDays);
  w.nextReview = next.toISOString();
  d.reviewEvents.push({ wordID: w.id, date: w.lastReviewed, grade: g });
}
function slot(p, now = Date.now()) {
  const date = new Date(now);
  return Math.floor(
    (+date - date.getTimezoneOffset() * 60000) / (duration(p) * 60000),
  );
}
// Each native widget reads the same projected, ordered pools as Today.
function plan(d, now = Date.now()) {
  const p = d.preferences;
  const candidates = d.words.filter(
    (w) => included(w, p.deckMode) && meaning(w, p),
  );
  const groups =
    p.deckMode === "mixed"
      ? [candidates.filter(library), candidates.filter((w) => !library(w))]
      : [candidates];
  const pools = groups
    .filter((g) => g.length)
    .map((g) => {
      const due = g.filter((w) => Date.parse(w.nextReview) <= now);
      return (p.prioritizeDue && due.length ? due : g).map((w) => ({
        id: w.id,
        term: w.term,
        definition: meaning(w, p),
        example: w.example || "",
        synonyms: w.synonyms || "",
        phonetic: w.phonetic || "",
        partOfSpeech: w.partOfSpeech || "",
        google: !!(
          w.engines?.[p.target] === "Google" && p.meaningLanguage !== "english"
        ),
      }));
    });
  return {
    pools,
    minutes: duration(p),
    language:
      p.meaningLanguage === "english"
        ? "EN"
        : (p.meaningLanguage === "both" ? "EN + " : "") +
          p.target.toUpperCase(),
  };
}
function pick(snapshot, index) {
  const a = snapshot.pools;
  if (!a.length) return null;
  const pool = a[index % a.length];
  return pool[Math.floor(index / a.length) % pool.length];
}
