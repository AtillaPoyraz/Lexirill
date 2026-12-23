"use strict";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  modal = $("dialog");
const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const paths = {
  Today: "M3 10l9-7 9 7v11h-6v-7H9v7H3Z",
  Library: "M4 3v18M9 3v18M14 4l5 16",
  Review: "M5 7h16v14H5zM2 16V3h15M9 14l2 2 5-5",
  Settings: "M3 6h5m4 0h9M3 18h9m4 0h5M8 3h4v6H8zM12 15h4v6h-4z",
  add: "M12 4v16M4 12h16",
  audio: "M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14",
  save: "M6 3h12v18l-6-4-6 4z",
  right: "M9 5l7 7-7 7",
  star: "M12 2l3 7 7 .5-5 5 1.5 7-6.5-4-6.5 4 1.5-7-5-5L9 9z",
  edit: "M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4",
};
const icon = (k, on = false) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`;
const decks = {
  mixed: "All words",
  personal: "My vocabulary",
  everyday: "Everyday English",
  academic: "Academic English",
  favorites: "Favorites",
};
const native = window.webkit?.messageHandlers?.loop || window.LoopAndroid;
const pending = new Map();
let seq = 0;
function call(op, args = {}) {
  return new Promise((resolve, reject) => {
    const id = ++seq;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(Error("No response. Please try again."));
    }, 120000);
    pending.set(id, (v, e) => {
      clearTimeout(timer);
      e ? reject(Error(e)) : resolve(v);
    });
    const msg = JSON.stringify({ op, id, ...args });
    native.postMessage(msg);
  });
}
window.loopResult = (id, value, error) => {
  pending.get(id)?.(value, error);
  pending.delete(id);
};
let d,
  p,
  tab = "Today",
  deck = "",
  q = "",
  filter = "all",
  langs = ["tr", "es", "ja", "de", "fr", "ar", "it", "ko", "pt", "zh"],
  current,
  reveal = false,
  toastTimer,
  serial = Promise.resolve(),
  snapshot,
  busy = false,
  queuedID,
  reviewId;
const nameOf = (l) => {
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(l);
  } catch {
    return l;
  }
};
const get = (id) => d.words.find((w) => w.id === id);
const uid = () =>
  crypto.randomUUID?.() ||
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) =>
    (
      (crypto.getRandomValues(new Uint8Array(1))[0] & (c === "x" ? 15 : 3)) |
      (c === "x" ? 0 : 8)
    ).toString(16),
  );
function toast(t) {
  clearTimeout(toastTimer);
  const out = modal.open ? $("#message") : $("output");
  out.textContent = t;
  out.hidden = false;
  toastTimer = setTimeout(() => {
    out.textContent = "";
    out.hidden = true;
  }, 4500);
}
function persist() {
  snapshot = plan(d);
  const data = JSON.stringify(d),
    widgets = JSON.stringify(snapshot);
  serial = serial
    .catch(() => {})
    .then(() =>
      native
        ? call("save", { data, widgets })
        : localStorage.setItem("lexirill-v1", data),
    );
  serial.catch((e) => toast("Save failed. " + e.message));
  return serial;
}
function select(label, k, options, value) {
  return `<label>${label}<select id="${k}">${Object.entries(options)
    .map(
      ([a, b]) =>
        `<option value="${esc(a)}" ${String(value) === a ? "selected" : ""}>${esc(b)}</option>`,
    )
    .join("")}</select></label>`;
}
const action = (a, t, cls = "") =>
  `<button type="button" data-a="${a}" class="${cls}">${t}</button>`;
const symbol = (a, k, label, on = false) =>
  `<button type="button" data-a="${a}" aria-label="${label}" class="${on ? "saved" : ""}">${icon(k, on)}</button>`;
const interval = (m) =>
  m === 1440 ? "Daily" : m >= 60 ? m / 60 + " h" : m + " min";
function hero(w, show = true) {
  const t = trans(w, p.target);
  return `<section class="hero"><div class="row"><small>${esc(decks[w.collection] || "My vocabulary")}</small>${symbol("audio", "audio", "Listen")}</div><h2>${esc(w.term)}</h2><div class="hint">${esc([w.partOfSpeech, w.phonetic].filter(Boolean).join(" · "))}</div>
 ${
   show
     ? `${visibleDirectTranslation(w, p) && visibleDirectTranslation(w, p) !== w.term ? `<p class="direct-term" dir="auto">${esc(visibleDirectTranslation(w, p))}</p>` : ""}${p.meaningLanguage === "both" && t && w.englishMeaning ? `<p class="meaning" dir="auto">${esc(w.englishMeaning)}</p><p class="meaning translated-definition" dir="auto">${esc(t)}</p>` : `<p class="meaning" dir="auto">${esc(meaning(w, p))}</p>`}${p.meaningLanguage !== "english" && !t ? '<div class="hint">English fallback · translation pending</div>' : ""}${(w.engines?.[p.target] === "Google" && p.meaningLanguage !== "english") || (p.meaningLanguage !== "english" && w.termEngines?.[p.target] === "Google") ? '<div class="hint">Translated by Google</div>' : ""}
 ${w.example ? `<blockquote>${esc(w.example)}</blockquote>` : ""}${tab === "Review" && w.synonyms ? `<p class="hint">${esc(w.synonyms)}</p>` : ""}`
     : '<p class="hint">Can you recall the meaning?</p>'
 }
 <footer><span>${tab === "Today" ? interval(duration(p)) + " · " + esc(snapshot.language) : "Review"}</span>${symbol("edit", "edit", "Edit word")}${symbol("save", "save", library(w) ? "Saved word" : "Save to library", library(w))}</footer></section>`;
}
function render() {
  p = d.preferences;
  const count = new Set(
    d.reviewEvents
      .filter((e) => day(e.date) === day(Date.now()))
      .map((e) => e.wordID),
  ).size;
  const due = queue(d);
  $("nav").innerHTML = ["Today", "Library", "Review", "Settings"]
    .map((t) => action(t, icon(t) + t, t === tab ? "active" : ""))
    .join("");
  let html = `<header><h1>${tab === "Today" ? '<img width="34" height="34" src="mark.svg" alt=""> Lexirill' : tab}</h1>${tab !== "Settings" ? '<button class="round" aria-label="Add word" data-a="add">' + icon("add") + "</button>" : ""}</header>`;
  if (tab === "Today") {
    current = get(pick(snapshot, slot(p))?.id);
    html += current
      ? hero(current)
      : `<div class="card">No words available. Add one or change your study source.${action("add", "Add word", "primary")}</div>`;
    html += `<section class="card"><div class="row"><h2>Daily review</h2><b>${count} / ${p.dailyGoal}</b></div><progress value="${Math.min(count, p.dailyGoal)}" max="${p.dailyGoal}"></progress>${action("Review", due.length ? (count >= p.dailyGoal ? "Keep practicing" : count ? "Continue review" : "Start review") : "View review status", "primary")}</section>`;
  } else if (tab === "Review") {
    current = due.find((w) => w.id === reviewId) || due[0];
    if (current?.id !== reviewId) reveal = false;
    reviewId = current?.id;
    html += `<div class="row labels"><small>${decks[p.deckMode]}</small><small>${count} / ${p.dailyGoal} today</small></div>`;
    html += current
      ? hero(current, reveal) +
        (reveal
          ? `<div class="row labels">${["again", "hard", "good"].map((g, i) => action(g, ["Again", "Hard", "Good"][i] + "<small>" + ["10 min", "1 day", Math.min(60, current.intervalDays === 0 ? 1 : current.intervalDays === 1 ? 3 : current.intervalDays * 2) + " d"][i] + "</small>", "grade")).join("")}</div>`
          : action("reveal", "Reveal meaning", "primary"))
      : '<section class="card"><h2>All caught up</h2><p>Your next cards will appear here when due.</p></section>';
  } else if (tab === "Library") {
    html += `<input type="search" id="search" placeholder="Search words, meanings or sources" value="${esc(q)}">`;
    if (deck)
      html += `<div class="row">${action("back", "‹ Collections")}${select("Show", "filter", { all: "All", due: "Due", star: "Favorites" }, filter)}</div><h2>${decks[deck]}</h2>`;
    html += '<div id="results"></div>';
  } else {
    const { favorites, ...sources } = decks;
    html += `<section class="card"><h2>Learning</h2>${select("Study source", "deckMode", sources, p.deckMode)}${select("Show meanings", "meaningLanguage", { english: "English only", translated: "Translation only", both: "Both" }, p.meaningLanguage)}${select("Translation language", "target", Object.fromEntries([...new Set([...langs, p.target])].sort((a, b) => nameOf(a).localeCompare(nameOf(b))).map((l) => [l, nameOf(l)])), p.target)}
  <small>${native ? "Language packs may need a download. Check machine translations before studying." : "Preview mode · use a mobile build for on-device translation."}</small>
  ${action("translate", busy ? "Stop after this word" : "Prepare missing translations", "primary")}<p id="status" class="hint"></p>
  <label>Daily goal<input type="number" id="dailyGoal" min="1" max="100" value="${p.dailyGoal}"></label></section>
  <details open><summary>Widgets</summary>${select("Change word every", "rotationInterval", Object.fromEntries([105, 110, 115, 130, 1, 3, 6, 12, 24].map((v) => [v, interval(duration({ rotationInterval: v }))])), p.rotationInterval)}<label class="row">Prioritize due words<input type="checkbox" id="prioritizeDue" ${p.prioritizeDue ? "checked" : ""}></label>${action("sync", "Refresh widgets")}<p class="hint">Add Word and Example side by side on the iPhone Lock Screen. On Android, add the Home Screen widget. Timing depends on your device.</p></details>
  <details><summary>Data & audio</summary>${action("export", "Export JSON")}${action("import", "Restore JSON")}<input hidden id="file" type="file" accept=".json,application/json">${action("test", "Test pronunciation")}</details>
  <details><summary>About & privacy</summary><p>Lexirill 1.0.0 · Open source · No ads or account. Your library stays on this device unless you export it. Widgets can display words while locked.</p><p>Online lookup sends your query to Free Dictionary API. Translation uses Apple Translation or Google ML Kit on device. Models may download and platform diagnostics may apply.</p><p>MIT license · Includes adapted WordNet 3.0 entries. No official IELTS affiliation.</p><pre id="license"></pre></details>`;
  }
  main.innerHTML = html;
  if (tab === "Library") results();
  if ($("#license")) $("#license").textContent = window.notices;
}
function results() {
  const list = $("#results");
  if (!deck && !q) {
    list.innerHTML = Object.entries(decks)
      .map(([k, t], i) =>
        action(
          "deck-" + k,
          icon(["save", "Library", "Today", "Review", "star"][i]) +
            `<span><b>${t}</b><small>${d.words.filter((w) => included(w, k)).length} words</small></span>` +
            icon("right"),
          "item row",
        ),
      )
      .join("");
    return;
  }
  const words = d.words
    .filter(
      (w) =>
        included(w, deck || "mixed") &&
        (filter === "all" ||
          (filter === "star"
            ? w.favorite
            : Date.parse(w.nextReview) <= Date.now())) &&
        [
          w.term,
          w.englishMeaning,
          w.source,
          w.synonyms,
          trans(w, p.target),
        ].some((x) => norm(x || "").includes(norm(q))),
    )
    .sort((a, b) => a.term.localeCompare(b.term, "en"));
  list.innerHTML =
    `<p class="hint labels">${words.length} words</p>` +
    words
      .map(
        (w) =>
          `<div class="row entry" data-id="${esc(w.id)}">${action("edit", "<b>" + esc(w.term) + '</b><small dir="auto">' + esc(meaning(w, p)) + "</small>" + ((w.engines?.[p.target] === "Google" && p.meaningLanguage !== "english") || (p.meaningLanguage !== "english" && w.termEngines?.[p.target] === "Google") ? "<small>Translated by Google</small>" : ""))}${symbol("star", "star", "Favorite", w.favorite)}${symbol("save", "save", library(w) ? "Saved word" : "Save word", library(w))}</div>`,
      )
      .join("") +
    (!words.length ? action("add", "Add word", "primary") : "");
}

let draft,
  stop = false;
function edit(w) {
  draft = w
    ? structuredClone(w)
    : {
        id: uid(),
        term: q,
        reviewCount: 0,
        intervalDays: 0,
        createdAt: new Date().toISOString(),
        nextReview: new Date().toISOString(),
      };
  const field = (k, t, v = draft[k]) =>
    `<label>${t}<input id="${k}" value="${esc(v)}" ${k === "term" ? 'maxlength="150" ' + (w?.collection ? "readonly" : "") : ""}></label>`;
  modal.innerHTML = `<header>${action("close", "Cancel")}<h2>${w ? "Edit word" : "New word"}</h2>${action("commit", "Save")}</header>
 ${field("term", "English word or phrase")}<div class="row wrap">${action("offline", "Find offline")}${action("online", "Search online")}${symbol("listen", "audio", "Listen")}</div>
 <small>Online search sends this term to Free Dictionary API.</small><p id="message" role="status"></p>
 <label>English definition<textarea id="englishMeaning" rows="3">${esc(draft.englishMeaning)}</textarea></label>
 ${field("directTranslation", "Word translation · " + esc(nameOf(p.target)), directTranslation(draft, p.target))}${action("singleTerm", "Translate word")}
 ${field("translation", "Definition · " + esc(nameOf(p.target)), trans(draft, p.target))}${action("single", "Translate definition")}
 <small id="credit">${draft.engines?.[p.target] === "Google" ? "Translated by Google" : ""}</small>
 <details><summary>More details</summary>${field("example", "English example")}${field("synonyms", "Synonyms")}${field("phonetic", "Pronunciation")}${field("partOfSpeech", "Part of speech")}${field("source", "Source")}<p class="hint" id="attribution">${esc(draft.lookupAttribution)}</p>${w ? '<p class="hint">Reviews · ' + w.reviewCount + " · Next " + new Date(w.nextReview).toLocaleString() + "</p>" : ""}</details>
 <label class="row">Favorite<input type="checkbox" id="favorite" ${draft.favorite ? "checked" : ""}></label>
 ${w && library(w) ? action("delete", w.collection ? "Remove from my vocabulary" : "Delete word", "danger") : ""}`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function setTranslation(w, t, engine) {
  w.translations = { ...w.translations, [p.target]: t };
  w.engines = { ...w.engines, [p.target]: engine };
  if (p.target.split("-")[0] === "tr") w.turkishMeaning = t;
}
async function translate(text) {
  if (!native)
    throw Error("Use the mobile app or enter a translation manually.");
  if (!text) throw Error("Enter a definition or word first.");
  return call("translate", { text, target: p.target });
}
async function prepareBatch() {
  if (busy) {
    stop = true;
    return;
  }
  if (!native) return toast("On-device translation needs the mobile app.");
  const todo = d.words.filter(
    (w) => included(w, p.deckMode) && ((!trans(w, p.target) && w.englishMeaning) || !directTranslation(w, p.target)),
  );
  if (!todo.length) return toast("No missing definitions in this collection.");
  if (
    !confirm(
      "Prepare " +
        todo.length +
        " translations? A language pack may download. Keep Settings open.",
    )
  )
    return;
  busy = true;
  stop = false;
  render();
  let done = 0;
  try {
    for (const w of todo) {
      if (stop || tab !== "Settings") break;
      $("#status").textContent = done + " / " + todo.length + " · " + w.term;
      const target = p.target,
        original = w.englishMeaning;
      const engine = window.LoopAndroid ? "Google" : "Apple";
      if (!directTranslation(w, target)) {
        const term = w.term, v = await translate(term);
        if (target !== p.target || stop) break;
        if (term === w.term && v.trim()) { w.termTranslations = {...w.termTranslations, [target]: v}; w.termEngines = {...w.termEngines, [target]: engine}; }
      }
      if (!trans(w, target) && original) {
        const v = await translate(original);
        if (target !== p.target || stop) break;
        if (original === w.englishMeaning) setTranslation(w, v, engine);
      }
      done++;
      if (done % 20 === 0) await persist();
    }
    toast(done + " translations prepared");
  } finally {
    busy = false;
    persist();
    render();
  }
}
function speak(text) {
  if (!text) return;
  if (native) return call("speak", { text });
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-GB";
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}
async function run(a, w) {
  if (!d) return;
  if (["Today", "Library", "Review", "Settings"].includes(a)) {
    if (busy) stop = true;
    tab = a;
    deck = q = "";
    filter = "all";
    reveal = false;
    window.scrollTo(0, 0);
    render();
    return;
  }
  if (a.startsWith("deck-")) {
    deck = a.slice(5);
    render();
    return;
  }
  if (a === "back") {
    deck = q = "";
    filter = "all";
    render();
    return;
  }
  if (a === "add") return edit();
  if (a === "edit") return edit(w);
  if (a === "close") return modal.close();
  if (a === "listen") return speak($("#term").value);
  if (a === "audio") return speak(w.term);
  if (a === "test") return speak("Vocabulary. Feasible. Improve.");
  if (a === "star") {
    w.favorite = !w.favorite;
    persist();
    render();
    return;
  }
  if (a === "save") {
    if (library(w)) return edit(w);
    w.inMyLibrary = true;
    persist();
    render();
    toast("Saved to My vocabulary");
    return;
  }
  if (a === "reveal") {
    reveal = true;
    render();
    return;
  }
  if (["again", "hard", "good"].includes(a) && reveal) {
    grade(d, w, a);
    reveal = false;
    reviewId = null;
    persist();
    render();
    return;
  }
  if (a === "delete") {
    if (
      !confirm(
        draft.collection
          ? "Remove from your list and keep study history?"
          : "Delete this word and its history?",
      )
    )
      return;
    if (draft.collection) get(draft.id).inMyLibrary = false;
    else {
      d.words = d.words.filter((v) => v.id !== draft.id);
      d.reviewEvents = d.reviewEvents.filter((e) => e.wordID !== draft.id);
    }
    await persist();
    modal.close();
    render();
    return;
  }
  if (a === "sync") {
    await persist();
    toast("Widget refresh requested");
    return;
  }
  if (a === "translate") return prepareBatch();
  if (a === "singleTerm") {
    const original = draft, target = p.target, term = $("#term").value.trim(), before = $("#directTranslation").value;
    const val = await translate(term);
    if (!modal.open || draft !== original || target !== p.target || term !== $("#term").value.trim() || before !== $("#directTranslation").value) return;
    $("#directTranslation").value = val;
    draft.termTranslations = {...draft.termTranslations, [target]: val};
    draft.termEngines = {...draft.termEngines, [target]: window.LoopAndroid ? "Google" : "Apple"};
    return;
  }
  if (a === "single") {
    const original = draft,
      source = $("#englishMeaning").value.trim() || $("#term").value.trim(),
      before = $("#translation").value;
    const val = await translate(source);
    if (
      !modal.open ||
      draft !== original ||
      before !== $("#translation").value ||
      source !== ($("#englishMeaning").value.trim() || $("#term").value.trim())
    )
      return;
    $("#translation").value = val;
    setTranslation(draft, val, window.LoopAndroid ? "Google" : "Apple");
    $("#credit").textContent = window.LoopAndroid
      ? "Translated by Google"
      : "Apple Translation";
    return;
  }
  if (a === "offline" || a === "online") {
    const term = $("#term").value.trim(),
      orig = draft;
    if (!term) return toast("Enter a word first.");
    let found = d.words.find((v) => norm(v.term) === norm(term));
    if (a === "online") {
      const res = await fetch(
        "https://api.dictionaryapi.dev/api/v2/entries/en/" +
          encodeURIComponent(term),
      );
      if (!res.ok)
        throw Error("No result. Try another word or enter it manually.");
      const [r] = await res.json(),
        m = r.meanings[0],
        def = m.definitions[0];
      found = {
        englishMeaning: def.definition,
        example: def.example,
        synonyms: m.synonyms?.join(", "),
        phonetic: r.phonetic,
        partOfSpeech: m.partOfSpeech,
        source: "Free Dictionary API",
        lookupAttribution: [
          r.license?.name,
          r.license?.url,
          ...(r.sourceUrls || []),
        ]
          .filter(Boolean)
          .join(" · "),
      };
    }
    if (!found) return toast("No local match. Try online search.");
    if (!modal.open || draft !== orig || term !== $("#term").value.trim())
      return;
    if (!get(draft.id) && found.id) {
      edit(found);
      toast("Found in your library.");
      return;
    }
    for (const k of [
      "englishMeaning",
      "example",
      "synonyms",
      "phonetic",
      "partOfSpeech",
      "source",
    ])
      if (found[k]) $("#" + k).value = found[k];
    draft.lookupAttribution = found.lookupAttribution;
    $("#attribution").textContent = draft.lookupAttribution || "";
    toast("Check the meaning before saving.");
    return;
  }
  if (a === "commit") {
    const term = $("#term").value.trim(),
      en = $("#englishMeaning").value.trim(),
      tr = $("#translation").value.trim();
    if (!term || term.length > 150 || (!en && !tr))
      return toast("Enter a word and at least one meaning.");
    const duplicate = d.words.find(
      (v) => v.id !== draft.id && norm(v.term) === norm(term),
    );
    if (duplicate) {
      if (confirm("Already in the catalog. Open the existing card instead?"))
        edit(duplicate);
      return;
    }
    if (en !== draft.englishMeaning)
      for (const [lang, engine] of Object.entries(draft.engines || {})) {
        if (engine && lang !== p.target) {
          delete draft.translations[lang];
          delete draft.engines[lang];
        }
      }
    const direct = $("#directTranslation").value.trim();
    if (term !== draft.term) { draft.termTranslations = {}; draft.termEngines = {}; }
    if (direct !== directTranslation(draft, p.target)) { draft.termTranslations = {...draft.termTranslations, [p.target]: direct}; draft.termEngines = {...draft.termEngines, [p.target]: ""}; }
    if (tr !== trans(draft, p.target)) setTranslation(draft, tr, "");
    for (const k of [
      "term",
      "englishMeaning",
      "example",
      "synonyms",
      "phonetic",
      "partOfSpeech",
      "source",
    ])
      draft[k] = $("#" + k).value.trim();
    draft.favorite = $("#favorite").checked;
    draft.inMyLibrary = true;
    const old = get(draft.id);
    if (old) Object.assign(old, draft);
    else d.words.unshift(draft);
    await persist();
    modal.close();
    render();
    toast("Saved");
    return;
  }
  if (a === "export") {
    const data = JSON.stringify(d);
    if (native) return call("export", { data });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([data], { type: "application/json" }),
    );
    link.download = "Lexirill.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    return;
  }
  if (a === "import") {
    if (busy) return toast("Stop translation first.");
    $("#file").click();
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  if (!b) return;
  const row = b.closest("[data-id]");
  run(b.dataset.a, row ? get(row.dataset.id) : current).catch((e) =>
    toast(e.message),
  );
});
document.addEventListener("input", (e) => {
  if (e.target.id === "search") {
    q = e.target.value;
    results();
  }
});
document.addEventListener("change", async (e) => {
  const el = e.target,
    k = el.id;
  try {
    if (k === "file") {
      const f = el.files[0];
      if (!f) return;
      if (f.size > 20000000) throw Error("Backup exceeds 20 MB.");
      const incoming = prepare(JSON.parse(await f.text()), window.catalog);
      if (
        confirm("Replace current words and review history with this backup?")
      ) {
        d = incoming;
        p = d.preferences;
        await persist();
        render();
        toast("Backup restored");
      }
    } else if (k === "filter") {
      filter = el.value;
      results();
    } else if (Object.hasOwn(defaults, k)) {
      if (busy) stop = true;
      p[k] =
        k === "prioritizeDue"
          ? el.checked
          : k === "dailyGoal"
            ? Math.max(1, Math.min(100, Math.round(Number(el.value) || 10)))
            : k === "rotationInterval"
              ? Number(el.value)
              : el.value;
      reviewId = null;
      persist();
      render();
    }
  } catch (err) {
    toast(err.message);
  }
});
window.openWord = (id) => {
  if (!d) {
    queuedID = id;
    return;
  }
  if (id === "add") edit();
  else if (get(id)) edit(get(id));
};
window.goBack = () => {
  if (modal.open) modal.close();
  else if (tab === "Library" && (deck || q)) run("back");
  else if (tab !== "Today") run("Today");
  else return false;
  return true;
};
async function boot() {
  const raw = native ? await call("load") : localStorage.getItem("lexirill-v1");
  d = prepare(raw ? JSON.parse(raw) : fresh(), window.catalog);
  p = d.preferences;
  await persist();
  render();
  if (queuedID) window.openWord(queuedID);
  if (native) {
    try {
      langs = (await call("languages")).filter((l) => !/^en(-|$)/.test(l));
      if (tab === "Settings") render();
    } catch {
      toast("Language discovery unavailable.");
    }
  }
}
boot().catch((e) => {
  main.textContent = "Could not open your library. " + e.message;
});
let lastSlot;
setInterval(() => {
  if (d && tab === "Today" && !modal.open && slot(p) !== lastSlot) {
    lastSlot = slot(p);
    render();
  }
}, 5000);
