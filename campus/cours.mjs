/**
 * DEV/LAB Campus — index des cours guidés.
 * Source unique : les leçons de learning.mjs, complétées par les métadonnées
 * du catalogue (titre, durée, compétences). Aucun contenu dupliqué à la main.
 */
import {lessons} from "./learning.mjs";
import {projectMap} from "./catalog.mjs";
import {levelFor, levelLabel} from "./learning-engine/activity-levels.mjs";
import {browserStorage, readHistory, activityState, stateLabel} from "./learning-engine/orchestrator.mjs";

export const LANGUAGES = Object.freeze([
  Object.freeze({
    id: "c", prefix: "c-", name: "Langage C", mark: "C",
    tagline: "Compilé dans le navigateur",
    intro: "Variables, fonctions, conditions et tableaux : les bases du C, compilées et vérifiées par de vrais tests."
  }),
  Object.freeze({
    id: "js", prefix: "js-", name: "JavaScript", mark: "JS",
    tagline: "Exécuté dans le navigateur",
    intro: "Fonctions, conditions et tableaux : du code JavaScript exécuté et confronté à ses tests."
  }),
  Object.freeze({
    id: "web", prefix: "web-", name: "HTML & CSS", mark: "</>",
    tagline: "Prévisualisé dans le navigateur",
    intro: "Structure, grilles et responsive : tu construis de vraies pages et tu les vérifies dans l’aperçu."
  })
]);

const LEVEL_RANK = {intro: 1, practice: 2, advanced: 3};
const CATALOG_LEVELS = {"Fondations": "intro", "Débutant": "intro", "Intermédiaire": "practice", "Projet": "advanced"};

export function normalizeText(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function titleFromId(id) {
  const slug = String(id).replace(/^(c|js|web)-/, "").replace(/-/g, " ").trim();
  return slug ? slug.charAt(0).toUpperCase() + slug.slice(1) : String(id);
}

/** Extrait court de la mise en situation : phrases entières tant que la limite est respectée. */
export function summaryOf(story, max = 200) {
  const clean = String(story ?? "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length <= max) return clean;
  const sentences = clean.match(/[^.!?]+[.!?]+(?:\s+|$)/g) || [clean];
  let out = "";
  for (const sentence of sentences) {
    const next = (out + " " + sentence).trim();
    if (next.length > max && out) break;
    out = next;
    if (out.length >= max) break;
  }
  if (!out) out = clean;
  if (out.length <= max) return out;
  const cut = out.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return (space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:—–-]+$/u, "") + "…";
}

export function languageOf(id) {
  return LANGUAGES.find(language => String(id).startsWith(language.prefix)) || null;
}

export function difficultyOf(id, project = null) {
  const level = levelFor(id) || CATALOG_LEVELS[project?.level] || "intro";
  return {id: level, label: levelLabel(level) || "Découverte", rank: LEVEL_RANK[level] || 1};
}

export function lessonCards() {
  return Object.entries(lessons).map(([id, guide], index) => {
    const project = Object.hasOwn(projectMap, id) ? projectMap[id] : null;
    const language = languageOf(id);
    const difficulty = difficultyOf(id, project);
    const title = project?.title || titleFromId(id);
    const summary = summaryOf(guide?.story);
    const skills = Array.isArray(project?.skills) ? project.skills : [];
    const languageId = language?.id || "autre";
    return {
      id,
      order: index,
      language,
      languageId,
      title,
      summary,
      stages: Array.isArray(guide?.stages) ? guide.stages.length : 0,
      steps: Array.isArray(guide?.walkthrough) ? guide.walkthrough.length : 0,
      difficulty,
      minutes: Number.isFinite(project?.minutes) ? project.minutes : null,
      skills,
      snippet: guide?.walkthrough?.[0]?.code || "",
      href: "index.html?project=" + encodeURIComponent(id) + "#studio",
      search: normalizeText([title, summary, id, language?.name || "", difficulty.label, ...skills].join(" "))
    };
  });
}

export function lessonGroups(cards = lessonCards()) {
  const groups = LANGUAGES.map(language => ({
    ...language,
    lessons: cards.filter(card => card.languageId === language.id)
  }));
  const others = cards.filter(card => card.languageId === "autre");
  if (others.length) {
    groups.push({
      id: "autre", name: "Autres leçons", mark: "…", tagline: "Cours guidés",
      intro: "D’autres leçons guidées du catalogue Campus.", lessons: others
    });
  }
  return groups.filter(group => group.lessons.length);
}

export function formatMinutes(total) {
  if (!Number.isFinite(total) || total <= 0) return "";
  if (total < 60) return total + " min";
  const hours = Math.floor(total / 60), minutes = total % 60;
  return minutes ? hours + " h " + String(minutes).padStart(2, "0") : hours + " h";
}

const $ = id => document.getElementById(id);
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function readStatuses() {
  let history = [];
  try {
    const storage = browserStorage();
    history = storage ? readHistory(storage) : [];
  } catch {
    history = [];
  }
  return id => activityState(history, id).status;
}

function paintStatus(node, id, statusFor) {
  const status = statusFor(id);
  if (status === "new") {
    node.hidden = true;
    node.textContent = "";
    delete node.dataset.state;
    return;
  }
  node.hidden = false;
  node.dataset.state = status;
  node.textContent = stateLabel(status);
}

function buildCard(card, statusFor) {
  const item = el("li", "lesson-item");
  item.dataset.lesson = card.id;

  const link = el("a", "lesson-card");
  link.href = card.href;

  const top = el("div", "lesson-top");
  const mark = el("span", "lesson-mark", card.language?.mark || "•");
  mark.dataset.language = card.languageId;
  mark.setAttribute("aria-hidden", "true");
  const badges = el("div", "lesson-badges");
  const difficulty = el("span", "lesson-badge lesson-difficulty", "N" + card.difficulty.rank + " · " + card.difficulty.label);
  difficulty.dataset.level = card.difficulty.id;
  difficulty.title = "Difficulté indicative : " + card.difficulty.label;
  badges.append(difficulty, el("span", "lesson-badge", card.stages + (card.stages > 1 ? " étapes" : " étape")));
  if (card.minutes) badges.append(el("span", "lesson-badge lesson-minutes", card.minutes + " min"));
  top.append(mark, badges);

  link.append(top, el("h3", "lesson-title", card.title), el("p", "lesson-summary", card.summary));

  if (card.snippet) {
    const snippet = el("code", "lesson-snippet", card.snippet);
    snippet.title = card.snippet;
    link.append(snippet);
  }

  const status = el("span", "lesson-status");
  status.hidden = true;

  const foot = el("div", "lesson-foot");
  const meta = el("div", "lesson-meta");
  if (card.skills.length) meta.append(el("span", "lesson-skills", card.skills.slice(0, 3).join(" · ")));
  meta.append(status);

  const open = el("span", "lesson-open", "Ouvrir dans le studio ");
  const arrow = el("span", "", "→");
  arrow.setAttribute("aria-hidden", "true");
  open.append(arrow);
  foot.append(meta, open);
  link.append(foot);

  item.append(link);
  paintStatus(status, card.id, statusFor);
  return {item, id: card.id, search: card.search, status};
}

function init() {
  const cards = lessonCards();
  const groups = lessonGroups(cards);
  let statusFor = readStatuses();

  const setText = (id, value) => {
    const node = $(id);
    if (node) node.textContent = String(value);
  };
  setText("stat-lecons", cards.length);
  setText("stat-langages", groups.filter(group => group.id !== "autre").length);
  setText("stat-etapes", cards.reduce((total, card) => total + card.stages, 0));
  setText("hero-total", cards.length);
  const start = $("cours-start");
  if (start && cards[0]) {
    start.href = cards[0].href;
    setText("cours-start-label", "Commencer : " + cards[0].title);
  }

  const jumps = $("cours-jumps");
  const list = $("cours-list");
  const query = $("cours-query");
  const reset = $("cours-reset");
  const empty = $("cours-empty");
  const count = $("cours-count");
  const sections = [];

  for (const group of groups) {
    const section = el("section", "cours-group");
    section.id = "cours-" + group.id;
    section.dataset.language = group.id;
    const titleId = section.id + "-title";
    section.setAttribute("aria-labelledby", titleId);

    const head = el("header", "cours-group-head");
    const mark = el("span", "cours-group-mark", group.mark);
    mark.setAttribute("aria-hidden", "true");
    const copy = el("div", "cours-group-copy");
    copy.append(el("p", "cours-group-kicker", String(group.tagline || "Cours guidés").toUpperCase()));
    const heading = el("h2", "", group.name);
    heading.id = titleId;
    copy.append(heading, el("p", "cours-group-intro", group.intro));
    const minutes = group.lessons.reduce((total, card) => total + (card.minutes || 0), 0);
    const meta = [group.lessons.length + (group.lessons.length > 1 ? " leçons" : " leçon")];
    if (minutes) meta.push(formatMinutes(minutes));
    head.append(mark, copy, el("span", "cours-group-count", meta.join(" · ")));

    const jump = el("a", "cours-jump");
    jump.href = "#" + section.id;
    jump.dataset.language = group.id;
    const jumpMark = el("span", "cours-jump-mark", group.mark);
    jumpMark.setAttribute("aria-hidden", "true");
    jump.append(jumpMark, el("span", "", group.name), el("span", "cours-jump-count", String(group.lessons.length)));
    jumps.append(jump);

    const grid = el("ol", "lesson-grid");
    const records = group.lessons.map(card => {
      const record = buildCard(card, statusFor);
      grid.append(record.item);
      return record;
    });
    section.append(head, grid);
    list.append(section);
    sections.push({section, jump, records});
  }

  function applyFilter() {
    const terms = normalizeText(query.value).split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const entry of sections) {
      let shown = 0;
      for (const record of entry.records) {
        const match = terms.every(term => record.search.includes(term));
        record.item.hidden = !match;
        if (match) shown++;
      }
      entry.section.hidden = shown === 0;
      entry.jump.hidden = shown === 0;
      visible += shown;
    }
    const total = cards.length;
    const recorded = cards.filter(card => statusFor(card.id) !== "new").length;
    let text = visible === total ? total + " cours guidés" : visible + " cours affiché" + (visible > 1 ? "s" : "") + " sur " + total;
    if (recorded) text += " · " + recorded + " cours avec un état enregistré sur cet appareil";
    count.textContent = text;
    empty.hidden = visible !== 0;
    reset.hidden = !query.value.trim();
  }

  function clearSearch() {
    query.value = "";
    applyFilter();
    query.focus();
  }

  query.addEventListener("input", applyFilter);
  reset.addEventListener("click", clearSearch);
  $("cours-empty-reset").addEventListener("click", clearSearch);
  window.addEventListener("pageshow", () => {
    statusFor = readStatuses();
    for (const entry of sections) {
      for (const record of entry.records) paintStatus(record.status, record.id, statusFor);
    }
    applyFilter();
  });
  applyFilter();
}

if (typeof document !== "undefined") init();
