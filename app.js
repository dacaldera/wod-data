const DATA_URL = "https://dacaldera.github.io/wod-data/workouts.json";

const SCORED = new Set(["TIME", "WEIGHT", "REPS", "ROUNDS/REPS"]);
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const GRAY = [92, 92, 92];
const YELLOW = [226, 193, 74];
const RED = [226, 59, 47];

const SYSTEM_LABEL = {
  cardio: "Cardio",
  anaerobic: "Anaerobic",
  power: "Power",
  coordination: "Skill",
  balance: "Balance",
  mobility: "Mobility",
};

const ICON_RULES = [
  ["dumbbell", /\bdumbbells?\b|\bdb\b/i],
  ["kettlebell", /\bkettlebells?\b|\bkb\b|\bgoblet\b/i],
  ["rope", /double[- ]?unders?|single[- ]?unders?|jump ?ropes?/i],
  ["rower", /calorie rows?|\bon (the )?rower\b|\berg\b|row erg/i],
  ["bike", /\bbikes?\b/i],
  ["run", /\bruns?\b|\brunning\b/i],
  ["burpee", /burpees?/i],
  ["box", /box jumps?/i],
  ["rig", /pull[- ]?ups?|toes[- ]to[- ]bars?|muscle[- ]?ups?|handstands?|ring rows?/i],
  ["band", /\bbands?\b/i],
  ["barbell", /snatches?|cleans?|deadlifts?|thrusters?|jerks?|\brdls?\b|romanian|barbell|\bsquats?\b|\bpress(?:es)?\b/i],
];

const ICONS = {
  barbell: '<path d="M2 12h20M5 8.5v7M8 6v12M16 6v12M19 8.5v7"/>',
  dumbbell: '<path d="M8 12h8M4.5 9.5v5M7.5 7.5v9M16.5 7.5v9M19.5 9.5v5"/>',
  kettlebell: '<circle cx="12" cy="15" r="5"/><path d="M9 11.5c0-3.2 6-3.2 6 0"/>',
  rope: '<path d="M8 6.5v2c0 5.2 8 5.2 8 0v-2"/><path d="M6.5 6.5h2.2M15.3 6.5H17.5"/>',
  rower: '<path d="M3 16.5h11"/><path d="M6.5 16.5 9 11h4.5"/><circle cx="17.2" cy="13.5" r="2.6"/>',
  bike: '<circle cx="6.5" cy="16" r="3"/><circle cx="17.5" cy="16" r="3"/><path d="M6.5 16 10.5 9.5h4.2L17.5 16M10.5 9.5 12.2 16"/>',
  run: '<circle cx="16" cy="5.2" r="1.8"/><path d="M14.2 8.2 16.5 10 15 14.2 18.6 16"/><path d="M15 14.2 11.6 20M16.2 13.6 19.2 20"/>',
  burpee: '<circle cx="7" cy="7" r="1.8"/><path d="M8.2 8.6 14 12.2 18 15"/><path d="M6 19.5h12"/><path d="M11 12.5v7"/>',
  box: '<path d="M4 10.5 12 6.5l8 4-8 4z"/><path d="M4 10.5V16l8 4 8-4v-5.5"/><path d="M12 14.5V20"/>',
  rig: '<path d="M3 5h18"/><circle cx="12" cy="9" r="1.7"/><path d="M12 10.7v3.2M9.2 12.4h5.6M10.2 20.5 12 14.2l1.8 6.3"/>',
  band: '<ellipse cx="12" cy="12" rx="7.2" ry="4.2"/>',
};

const NEUTRAL = {
  hair: "#2a2a28",
  head: "#4a4744",
  hands: "#4a4744",
  feet: "#4a4744",
  knees: "#4a4744",
  ankles: "#4a4744",
};

const REGION_LABEL = {
  chest: "Chest",
  obliques: "Obliques",
  abs: "Abs",
  biceps: "Biceps",
  triceps: "Triceps",
  neck: "Neck",
  trapezius: "Traps",
  deltoids: "Delts",
  adductors: "Adductors",
  quadriceps: "Quads",
  tibialis: "Shins",
  calves: "Calves",
  forearm: "Forearms",
  "upper-back": "Upper back",
  "lower-back": "Lower back",
  gluteal: "Glutes",
  hamstring: "Hamstrings",
};

const FRONT_MAP = {
  chest: ["upper_chest", "lower_chest"],
  obliques: ["obliques", "serratus"],
  abs: ["abs"],
  biceps: ["biceps"],
  triceps: ["triceps"],
  neck: ["neck"],
  trapezius: ["upper_traps"],
  deltoids: ["front_delts", "side_delts"],
  adductors: ["adductors"],
  quadriceps: ["vastus", "rectus_femoris", "hip_flexors"],
  tibialis: ["tibialis"],
  calves: ["gastrocnemius", "soleus"],
  forearm: ["forearm_flexors", "forearm_extensors"],
};

const BACK_MAP = {
  neck: ["neck"],
  trapezius: ["upper_traps", "lower_traps"],
  deltoids: ["rear_delts", "side_delts"],
  "upper-back": ["rhomboids", "lats", "rotator_cuff", "teres_major"],
  triceps: ["triceps"],
  "lower-back": ["erectors"],
  forearm: ["forearm_flexors", "forearm_extensors"],
  gluteal: ["glutes", "glute_med"],
  adductors: ["adductors"],
  hamstring: ["hamstrings"],
  calves: ["gastrocnemius", "soleus"],
};

const state = {
  data: null,
  error: false,
  view: "today",
  date: null,
  selected: null,
  loads: {},
  groupLoads: {},
  scaleMax: 5,
  loadMeta: null,
  range: "14",
  logAttended: false,
  loadAttended: true,
};

const mainEl = document.getElementById("main");
const headingEl = document.getElementById("heading");
const footEl = document.getElementById("foot");

document.querySelector(".tabs").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  go(button.dataset.view);
});

headingEl.addEventListener("click", (event) => {
  const step = event.target.closest("[data-step]");
  if (step) {
    if (!step.hasAttribute("disabled")) shiftDay(Number(step.dataset.step));
    return;
  }
  const range = event.target.closest("[data-range]");
  if (range) {
    state.range = range.dataset.range;
    render();
    return;
  }
  const attend = event.target.closest("[data-attend]");
  if (attend) {
    const on = attend.dataset.mode === "yes";
    if (attend.dataset.attend === "load") state.loadAttended = on;
    else state.logAttended = on;
    render();
  }
});

mainEl.addEventListener("click", (event) => {
  const muscle = event.target.closest("[data-muscle]");
  if (muscle) {
    state.selected = `${muscle.dataset.side}:${muscle.dataset.muscle}`;
    paintSelection();
    return;
  }
  if (event.target.closest("[data-back]")) {
    go("log");
    return;
  }
  const day = event.target.closest("[data-date]");
  if (day) go("day", day.getAttribute("data-date"));
});

window.addEventListener("popstate", () => {
  applyRoute();
  render();
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") loadData(true);
});

function applyRoute() {
  const hash = location.hash.replace(/^#/, "");
  if (hash === "log") {
    state.view = "log";
    state.date = null;
  } else if (hash === "load") {
    state.view = "load";
    state.date = null;
  } else if (hash.startsWith("day/")) {
    state.view = "day";
    state.date = hash.slice(4);
  } else if (hash.startsWith("today/")) {
    state.view = "today";
    state.date = hash.slice(6);
  } else {
    state.view = "today";
    state.date = null;
  }
}

function go(view, date) {
  state.view = view;
  state.date = date || null;
  const hash = view === "day" ? `#day/${date}` : view === "today" ? (date ? `#today/${date}` : "#today") : `#${view}`;
  if (location.hash !== hash) history.pushState(null, "", hash);
  render();
  window.scrollTo(0, 0);
}

async function loadData(quiet) {
  try {
    const response = await fetch(DATA_URL, { cache: "no-cache" });
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    const same = state.data && state.data.generated_at === data.generated_at;
    state.data = data;
    state.error = false;
    if (!same || !quiet) render();
  } catch (error) {
    if (!state.data) {
      state.error = true;
      render();
    }
  }
}

function sessions() {
  return [...(state.data.workouts || [])].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

function currentWorkout() {
  const list = sessions();
  if (!list.length) return null;
  if (state.date) return list.find((workout) => workout.date === state.date) || list[list.length - 1];
  return list[list.length - 1];
}

function went(workout) {
  return workout.attended === true;
}

function windowSessions(list) {
  const end = list[list.length - 1].date;
  const span = state.range === "all" ? list : list.filter((workout) => workout.date >= addDays(end, -14));
  return state.loadAttended ? span.filter(went) : span;
}

function sumWorked(list) {
  const totals = {};
  for (const workout of list) {
    const worked = workout.muscles && workout.muscles.core && workout.muscles.core.worked;
    if (!worked) continue;
    for (const [id, value] of Object.entries(worked)) totals[id] = (totals[id] || 0) + value;
  }
  return totals;
}

function sumGroups(list) {
  const totals = {};
  for (const workout of list) {
    const worked = workout.groups && workout.groups.core && workout.groups.core.worked;
    if (!worked) continue;
    for (const [id, value] of Object.entries(worked)) totals[id] = (totals[id] || 0) + value;
  }
  return totals;
}

function prepare() {
  state.loads = {};
  state.groupLoads = {};
  state.scaleMax = 5;
  state.loadMeta = null;
  if (!state.data) return;
  const list = sessions();
  if (!list.length) return;
  if (state.view === "load") {
    const pack = windowSessions(list);
    state.loadMeta = { count: pack.length, all: state.range === "all" };
    state.loads = sumWorked(pack);
    state.groupLoads = sumGroups(pack);
    const max = Math.max(0, ...Object.values(state.loads));
    state.scaleMax = max > 0 ? max : 1;
    return;
  }
  const workout = currentWorkout();
  state.loads = (workout && workout.muscles && workout.muscles.core && workout.muscles.core.worked) || {};
}

function render() {
  prepare();
  const tab = state.view === "day" ? "log" : state.view;
  document.querySelectorAll(".tabs button").forEach((button) => {
    button.setAttribute("aria-selected", button.dataset.view === tab ? "true" : "false");
  });
  headingEl.innerHTML = headingHTML();
  mainEl.innerHTML = mainHTML();
  footEl.textContent = footText();
}

function headingHTML() {
  if (!state.data) return "";
  if (state.view === "log") {
    return `<p class="kicker">History</p><h1>Sessions</h1>${attendHTML("log")}`;
  }
  if (state.view === "load") {
    const meta = state.loadMeta;
    const count = meta ? meta.count : 0;
    const title = meta && meta.all ? "All time" : "Last 14 days";
    return `<p class="kicker">${count} session${count === 1 ? "" : "s"}</p><h1>${title}</h1>${rangeHTML()}${attendHTML("load")}`;
  }
  const workout = currentWorkout();
  if (!workout) return `<h1>No sessions</h1>`;
  const when = parts(workout.date);
  const ends = dayEnds(workout);
  const back = state.view === "day" ? `<button type="button" class="back" data-back>Sessions</button>` : "";
  const score = scoreText(workout.his_score);
  const systems = systemLine(workout);
  const missed = workout.attended === false ? `<p class="missed">Missed</p>` : "";
  return `${back}<div class="date-nav"><button type="button" class="step" data-step="-1" aria-label="Previous day"${ends.prev ? "" : " disabled"}>‹</button><div class="date-block"><p class="kicker">${when.weekday}</p><h1>${when.month} ${when.day}</h1></div><button type="button" class="step" data-step="1" aria-label="Next day"${ends.next ? "" : " disabled"}>›</button></div>${missed}${score ? `<p class="score">${esc(score)}</p>` : ""}${systems ? `<p class="systems">${esc(systems)}</p>` : ""}`;
}

function rangeHTML() {
  return `<div class="range" role="group" aria-label="Time span"><button type="button" data-range="14" aria-pressed="${state.range === "14" ? "true" : "false"}">14 days</button><button type="button" data-range="all" aria-pressed="${state.range === "all" ? "true" : "false"}">All time</button></div>`;
}

function attendHTML(which) {
  const on = which === "load" ? state.loadAttended : state.logAttended;
  const allLabel = which === "load" ? "All days" : "All";
  return `<div class="range" role="group" aria-label="Attendance"><button type="button" data-attend="${which}" data-mode="yes" aria-pressed="${on ? "true" : "false"}">Attended</button><button type="button" data-attend="${which}" data-mode="no" aria-pressed="${on ? "false" : "true"}">${allLabel}</button></div>`;
}

function shiftDay(delta) {
  const list = sessions();
  const current = currentWorkout();
  if (!current) return;
  const index = list.findIndex((workout) => workout.date === current.date);
  const next = list[index + delta];
  if (!next) return;
  go(state.view === "day" ? "day" : "today", next.date);
}

function dayEnds(workout) {
  const list = sessions();
  const index = list.findIndex((item) => item.date === workout.date);
  return { prev: index > 0, next: index >= 0 && index < list.length - 1 };
}

function mainHTML() {
  if (state.error && !state.data) return `<p class="status">The log didn’t load. Open the app again when you have a signal.</p>`;
  if (!state.data) return `<p class="status">Loading</p>`;
  if (state.view === "log") return logHTML();
  if (state.view === "load") {
    if (state.loadMeta && state.loadMeta.count === 0) return `<p class="status">No attended sessions in this span.</p>`;
    return `${bodyBlock()}${rankHTML()}`;
  }
  const workout = currentWorkout();
  if (!workout) return `<p class="status">No sessions yet.</p>`;
  return `${bodyBlock()}${movesHTML(workout)}${scoredHTML(workout)}${recoveryHTML(workout)}${notesHTML(workout)}`;
}

function bodyBlock() {
  return `<div class="bodies">${figure("front")}${figure("back")}</div><p class="caption" id="caption">${captionHTML()}</p><div class="key" aria-hidden="true"><span>Less</span><i></i><span>More</span></div>`;
}

function figure(side) {
  const parts = (window.ANATOMY && window.ANATOMY[side]) || [];
  const map = side === "back" ? BACK_MAP : FRONT_MAP;
  const label = side === "front" ? "Front" : "Back";
  const viewBox = side === "front" ? "0 0 724 1448" : "724 0 724 1448";
  const paths = parts
    .map((part) => part.paths.map((d) => regionPath(side, part.slug, d, map)).join(""))
    .join("");
  return `<figure><svg class="fig" viewBox="${viewBox}" role="group" aria-label="${label}">${paths}</svg><figcaption>${label}</figcaption></figure>`;
}

function regionPath(side, slug, d, map) {
  if (NEUTRAL[slug]) return `<path class="skin" fill="${NEUTRAL[slug]}" d="${d}"/>`;
  const value = regionLoad(slug, map);
  const on = state.selected === `${side}:${slug}` ? " is-on" : "";
  const name = REGION_LABEL[slug] || slug;
  return `<path data-muscle="${slug}" data-side="${side}" aria-label="${esc(name)}" class="${on.trim()}" fill="${heat(value, state.scaleMax)}" d="${d}"/>`;
}

function regionLoad(slug, map) {
  const ids = map[slug] || [];
  return ids.reduce((max, id) => Math.max(max, state.loads[id] || 0), 0);
}

function captionHTML() {
  if (!state.selected || !state.selected.includes(":")) return "Tap a muscle";
  const [side, slug] = state.selected.split(":");
  const map = side === "back" ? BACK_MAP : FRONT_MAP;
  const bits = (map[slug] || [])
    .map((id) => ({ name: muscleName(id), value: state.loads[id] || 0 }))
    .filter((item) => item.value > 0.05)
    .sort((a, b) => b.value - a.value);
  const label = esc(REGION_LABEL[slug] || slug);
  const tail = state.view === "load" ? " over these sessions" : "";
  if (!bits.length) return `${label} <em>· quiet${tail}</em>`;
  const detail = bits.map((item) => `${esc(item.name)} ${fmt(item.value)}`).join(" · ");
  return `${label} <em>· ${detail}${tail}</em>`;
}

function paintSelection() {
  document.querySelectorAll("[data-muscle]").forEach((path) => {
    path.classList.toggle("is-on", `${path.dataset.side}:${path.dataset.muscle}` === state.selected);
  });
  const caption = document.getElementById("caption");
  if (caption) caption.innerHTML = captionHTML();
}

function movesHTML(workout) {
  const moves = workout.movements || [];
  if (!moves.length) return "";
  const items = moves
    .map((name) => {
      const mark = iconsFor(name)[0];
      return `<li>${mark ? icon(mark) : ""}<span>${esc(name)}</span></li>`;
    })
    .join("");
  return `<ul class="moves">${items}</ul>`;
}

function scoredHTML(workout) {
  return (workout.sections || [])
    .filter((section) => SCORED.has(section.tag))
    .map((section) => pieceHTML(section))
    .join("");
}

function notesHTML(workout) {
  const extra = (workout.sections || []).filter((section) => !SCORED.has(section.tag));
  if (!extra.length) return "";
  return `<details class="more"><summary>Warm-up and notes</summary>${extra.map((section) => pieceHTML(section, true)).join("")}</details>`;
}

function pieceHTML(section, quiet) {
  const marks = iconsFor(`${section.name || ""}\n${section.text || ""}`).slice(0, 4);
  const tag = section.tag && section.tag !== "NO SCORE" && section.tag !== "COMMENT ONLY" ? section.tag : "";
  return `<article class="piece"><div class="piece-head">${marks.length ? `<span class="icos">${marks.map(icon).join("")}</span>` : ""}<h2>${esc(section.name || "Workout")}</h2>${tag && !quiet ? `<span class="tag">${esc(tag)}</span>` : ""}</div><p class="text">${esc(cleanText(section.text || ""))}</p></article>`;
}

function recoveryHTML(workout) {
  const items = workout.recovery && workout.recovery.items;
  if (!items || !items.length) return "";
  const rows = items
    .map((item) => {
      const href = `https://www.google.com/search?q=${encodeURIComponent(`${item.name} exercise`)}`;
      const dose = item.dose ? `<span class="dose">${esc(item.dose)}</span>` : "";
      const how = item.how ? `<p class="how">${esc(item.how)}</p>` : "";
      return `<div class="rec-item"><p class="rec-line"><a href="${href}" target="_blank" rel="noopener noreferrer">${esc(item.name)}</a>${dose}</p>${how}</div>`;
    })
    .join("");
  return `<section class="rec-block"><h2>Recovery</h2>${rows}</section>`;
}

function rankHTML() {
  const ranked = rankedGroups();
  if (!ranked.length) return "";
  const max = ranked[0].value || 1;
  const bars = ranked
    .map((group) => {
      const width = Math.max(0, Math.min(100, (group.value / max) * 100));
      return `<div class="bar-row"><span class="bar-name">${esc(group.name)}</span><span class="track"><i style="width:${width}%"></i></span><b>${fmt(group.value)}</b></div>`;
    })
    .join("");
  return `<section class="ranks"><h2>Muscle rank</h2>${bars}</section>${laggingHTML(ranked, max)}`;
}

function laggingHTML(ranked, max) {
  const list = state.loadAttended ? sessions().filter(went) : sessions();
  let title = "Quiet lately";
  let rows = [];
  if (state.range === "all") {
    title = "Lightest overall";
    rows = ranked
      .filter((group) => group.value < max * 0.25)
      .slice()
      .reverse()
      .map((group) => ({ name: group.name, note: fmt(group.value) }));
  } else {
    const end = sessions()[sessions().length - 1].date;
    const start = addDays(end, -14);
    const names = Object.fromEntries((state.data.groups || []).map((group) => [group.id, group.name]));
    rows = Object.entries(names)
      .map(([id, name]) => {
        const since = lastHit(list, id);
        const note = since ? parts(since).month + " " + parts(since).day : "Not in the log";
        return { name, note, since: since || "" };
      })
      .filter((row) => !row.since || row.since < start)
      .sort((a, b) => (a.since < b.since ? -1 : a.since > b.since ? 1 : 0));
  }
  if (!rows.length) return `<section class="lag"><h2>${title}</h2><p class="quiet-note">Nothing sitting out.</p></section>`;
  const items = rows
    .map((row) => `<li><span>${esc(row.name)}</span><em>${esc(row.note)}</em></li>`)
    .join("");
  return `<section class="lag"><h2>${title}</h2><ul>${items}</ul></section>`;
}

function rankedGroups() {
  const names = Object.fromEntries((state.data.groups || []).map((group) => [group.id, group.name]));
  return Object.entries(state.groupLoads)
    .map(([id, value]) => ({ id, name: names[id] || id.replace(/_/g, " "), value }))
    .sort((a, b) => b.value - a.value);
}

function lastHit(list, id) {
  for (let index = list.length - 1; index >= 0; index -= 1) {
    const worked = list[index].groups && list[index].groups.core && list[index].groups.core.worked;
    if (worked && worked[id] >= 1) return list[index].date;
  }
  return null;
}

function logHTML() {
  const list = sessions()
    .slice()
    .reverse()
    .filter((workout) => !state.logAttended || went(workout));
  if (!list.length) return `<p class="status">No attended sessions in the log.</p>`;
  return list
    .map((workout, index) => {
      const when = parts(workout.date);
      const older = list[index + 1];
      const gap = older ? dayNumber(workout.date) - dayNumber(older.date) : 0;
      const gapHTML = gap > 4 ? `<p class="gap">${gap} days since ${parts(older.date).month} ${parts(older.date).day}</p>` : "";
      const marks = dayIcons(workout);
      const preview = scoredPreview(workout);
      const missed = workout.attended === false;
      const mark = state.logAttended ? "" : `<em class="mark ${missed ? "is-missed" : "is-went"}">${missed ? "Missed" : "Went"}</em>`;
      return `<div class="entry"><button type="button" class="log-btn${missed ? " is-out" : ""}" data-date="${workout.date}"><div class="log-date"><span>${when.weekday.slice(0, 3)}</span><strong>${when.month} ${when.day}</strong>${mark}</div><div class="log-main">${marks.length ? `<span class="icos">${marks.map(icon).join("")}</span>` : ""}<p class="log-copy">${esc(preview)}</p></div></button>${gapHTML}</div>`;
    })
    .join("");
}

function scoredPreview(workout) {
  const lines = (workout.sections || [])
    .filter((section) => SCORED.has(section.tag))
    .map((section) => {
      const line = cleanText(section.text || section.name || "")
        .split("\n")
        .map((part) => part.trim())
        .find(Boolean);
      return line || section.name;
    })
    .filter(Boolean);
  return lines.slice(0, 2).join(" · ") || "Session";
}

function dayIcons(workout) {
  const blobs = [];
  for (const section of workout.sections || []) {
    if (!SCORED.has(section.tag)) continue;
    blobs.push(section.name || "", section.text || "");
  }
  for (const name of workout.movements || []) blobs.push(name);
  return iconsFor(blobs.join("\n")).slice(0, 5);
}

function footText() {
  if (!state.data || !state.data.generated_at) return "";
  const when = new Date(state.data.generated_at);
  if (Number.isNaN(when.getTime())) return `Updated ${state.data.generated_at}`;
  const label = when.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  return `Updated ${label}`;
}

function systemLine(workout) {
  const core = (workout.systems && workout.systems.core) || {};
  return Object.entries(core)
    .filter(([, value]) => value >= 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([id]) => SYSTEM_LABEL[id] || id)
    .join(" · ");
}

function muscleName(id) {
  const list = (state.data && state.data.muscles) || [];
  const hit = list.find((muscle) => muscle.id === id);
  return hit ? hit.name : id.replace(/_/g, " ");
}

function iconsFor(text) {
  const masked = String(text).replace(/air squats?/gi, "");
  const found = [];
  for (const [name, pattern] of ICON_RULES) {
    if (pattern.test(masked) && !found.includes(name)) found.push(name);
  }
  const bell = found.includes("dumbbell") || found.includes("kettlebell");
  const explicit = /barbell/i.test(masked);
  return found.filter((name) => !(name === "barbell" && bell && !explicit));
}

function icon(name) {
  const body = ICONS[name];
  if (!body) return "";
  return `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

function heat(value, scaleMax) {
  const t = Math.max(0, Math.min(1, (Number(value) || 0) / scaleMax));
  if (t <= 0) return "rgb(92,92,92)";
  if (t < 0.4) return mix(GRAY, YELLOW, t / 0.4);
  return mix(YELLOW, RED, (t - 0.4) / 0.6);
}

function mix(a, b, t) {
  const channels = a.map((channel, index) => Math.round(channel + (b[index] - channel) * t));
  return `rgb(${channels.join(",")})`;
}

function scoreText(score) {
  if (score == null || score === "") return "";
  if (typeof score === "string" || typeof score === "number") return String(score);
  if (typeof score === "object") {
    const hit = ["display", "text", "result", "score", "value"].map((key) => score[key]).find((value) => value != null && value !== "");
    return hit != null ? String(hit) : "";
  }
  return "";
}

function parts(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return { weekday: WEEKDAYS[date.getDay()], month: MONTHS[month - 1], day, year };
}

function dayNumber(iso) {
  const [year, month, day] = iso.split("-").map(Number);
  return Math.round(Date.UTC(year, month - 1, day) / 86400000);
}

function addDays(iso, amount) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function cleanText(value) {
  return String(value).replace(/\r\n/g, "\n").replace(/[ \t]+\n/g, "\n").trim();
}

function fmt(value) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

applyRoute();
render();
loadData(false);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
