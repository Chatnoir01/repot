/**
 * DEV/LAB Campus — index des cours guidés.
 * Source unique : les leçons de learning.mjs, complétées par les métadonnées
 * du catalogue (titre, durée, compétences). Aucun contenu dupliqué à la main.
 */
import {lessons} from "./learning.mjs";
import {projectMap} from "./catalog.mjs";
import {practiceList} from "./labs/practice.mjs";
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

export const PRACTICE_LANGUAGES = Object.freeze([
  Object.freeze({
    id: "python", name: "Python", mark: "PY",
    tagline: "Exécuté dans l’Atelier",
    intro: "Conditions, boucles, chaînes et dictionnaires : des exercices guidés exécutés pas à pas dans l’Atelier."
  }),
  Object.freeze({
    id: "sql", name: "SQL", mark: "SQL",
    tagline: "Requêtes sur une base d’exemple",
    intro: "Trier, filtrer, agréger : des requêtes SQL exécutées sur une vraie base dans l’Atelier."
  }),
  Object.freeze({
    id: "js", name: "JavaScript", mark: "JS",
    tagline: "Exécuté dans l’Atelier",
    intro: "Des exercices JavaScript pour s’entraîner sur les chaînes, les nombres et les tableaux."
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
      kind: "guided",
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

export function practiceLanguageOf(language) {
  return PRACTICE_LANGUAGES.find(item => item.id === language) || null;
}

/** Les 45 pratiques guidées de l’Atelier : chacune possède déjà sa mini-leçon « Comprendre avant de coder ». */
export function practiceCards() {
  return practiceList().map((exercise, index) => {
    const language = practiceLanguageOf(exercise.language);
    const lesson = exercise.learning?.lesson || {};
    const difficulty = difficultyOf(exercise.id, null);
    const summary = summaryOf(lesson.summary || exercise.mission);
    const steps = Array.isArray(lesson.steps) ? lesson.steps.length : 0;
    const concept = String(exercise.concept || "").trim();
    const snippet = String(lesson.code || exercise.starter || "").split("\n").map(line => line.trim()).find(Boolean) || "";
    const languageId = language?.id || "autre";
    return {
      id: exercise.id,
      kind: "practice",
      order: index,
      language,
      languageId,
      title: exercise.title,
      summary,
      concept,
      stages: 0,
      steps,
      difficulty,
      minutes: null,
      skills: concept ? [concept] : [],
      snippet,
      href: "labs/index.html?lang=" + encodeURIComponent(exercise.language) + "&exercise=" + encodeURIComponent(exercise.id),
      search: normalizeText([exercise.title, summary, exercise.id, language?.name || "", concept, difficulty.label].join(" "))
    };
  });
}

export function practiceGroups(cards = practiceCards()) {
  const groups = PRACTICE_LANGUAGES.map(language => ({
    ...language,
    lessons: cards.filter(card => card.languageId === language.id)
  }));
  const others = cards.filter(card => !PRACTICE_LANGUAGES.some(language => language.id === card.languageId));
  if (others.length) {
    groups.push({
      id: "autre", name: "Autres pratiques", mark: "…", tagline: "Atelier",
      intro: "D’autres exercices guidés de l’Atelier.", lessons: others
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
  const practice = card.kind === "practice";
  const item = el("li", "lesson-item");
  item.dataset.lesson = card.id;
  item.dataset.kind = card.kind || "guided";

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
  badges.append(difficulty);
  const stepCount = practice ? card.steps : card.stages;
  if (stepCount) badges.append(el("span", "lesson-badge", stepCount + (stepCount > 1 ? " étapes" : " étape")));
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
  const skillText = practice && card.concept ? "Notion : " + card.concept : card.skills.slice(0, 3).join(" · ");
  if (skillText) meta.append(el("span", "lesson-skills", skillText));
  meta.append(status);

  const open = el("span", "lesson-open", practice ? "Ouvrir dans l’Atelier " : "Ouvrir dans le studio ");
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
  const practice = practiceCards();
  const practiceGroupsList = practiceGroups(practice);
  let statusFor = readStatuses();

  const setText = (id, value) => {
    const node = $(id);
    if (node) node.textContent = String(value);
  };
  setText("stat-lecons", cards.length);
  setText("stat-langages", groups.filter(group => group.id !== "autre").length);
  setText("stat-etapes", cards.reduce((total, card) => total + card.stages, 0));
  setText("hero-total", cards.length);
  setText("hero-practices", practice.length);
  const start = $("cours-start");
  if (start && cards[0]) {
    start.href = cards[0].href;
    setText("cours-start-label", "Commencer : " + cards[0].title);
  }

  const jumps = $("cours-jumps");
  const list = $("cours-list");
  const practiceJumps = $("practice-jumps");
  const practiceListRoot = $("practice-list");
  const practiceSection = $("atelier");
  const query = $("cours-query");
  const reset = $("cours-reset");
  const empty = $("cours-empty");
  const count = $("cours-count");
  const sections = [];
  const practiceSections = [];

  function buildGroup(group, prefix, jumpsRoot, container, target, noun) {
    const section = el("section", "cours-group");
    section.id = prefix + group.id;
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
    const meta = [group.lessons.length + " " + noun + (group.lessons.length > 1 ? "s" : "")];
    if (minutes) meta.push(formatMinutes(minutes));
    head.append(mark, copy, el("span", "cours-group-count", meta.join(" · ")));

    const jump = el("a", "cours-jump");
    jump.href = "#" + section.id;
    jump.dataset.language = group.id;
    const jumpMark = el("span", "cours-jump-mark", group.mark);
    jumpMark.setAttribute("aria-hidden", "true");
    jump.append(jumpMark, el("span", "", group.name), el("span", "cours-jump-count", String(group.lessons.length)));
    jumpsRoot.append(jump);

    const grid = el("ol", "lesson-grid");
    const records = group.lessons.map(card => {
      const record = buildCard(card, statusFor);
      grid.append(record.item);
      return record;
    });
    section.append(head, grid);
    container.append(section);
    target.push({section, jump, records});
  }

  for (const group of groups) buildGroup(group, "cours-", jumps, list, sections, "leçon");
  for (const group of practiceGroupsList) buildGroup(group, "atelier-", practiceJumps, practiceListRoot, practiceSections, "exercice");

  function filterSections(entries, terms) {
    let visible = 0;
    for (const entry of entries) {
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
    return visible;
  }

  function applyFilter() {
    const searching = query.value.trim().length > 0;
    const terms = normalizeText(query.value).split(/\s+/).filter(Boolean);
    const visibleGuided = filterSections(sections, terms);
    const visiblePractice = filterSections(practiceSections, terms);
    if (practiceSection) practiceSection.hidden = visiblePractice === 0;

    let text;
    if (!searching) {
      text = cards.length + " cours guidés · " + practice.length + " pratiques guidées dans l’Atelier";
    } else {
      const guidedLabel = visibleGuided === 0
        ? "aucun cours affiché"
        : visibleGuided + " cours affiché" + (visibleGuided > 1 ? "s" : "") + " sur " + cards.length;
      const practiceLabel = visiblePractice === 0
        ? "aucune pratique affichée"
        : visiblePractice + " pratique" + (visiblePractice > 1 ? "s" : "") + " affichée" + (visiblePractice > 1 ? "s" : "") + " sur " + practice.length;
      text = guidedLabel + " · " + practiceLabel;
    }
    const recorded = [...cards, ...practice].filter(card => statusFor(card.id) !== "new").length;
    if (recorded) text += " · " + recorded + " activité" + (recorded > 1 ? "s" : "") + " avec un état enregistré sur cet appareil";
    count.textContent = text;
    empty.hidden = visibleGuided + visiblePractice !== 0;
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
    for (const entry of [...sections, ...practiceSections]) {
      for (const record of entry.records) paintStatus(record.status, record.id, statusFor);
    }
    applyFilter();
  });
  applyFilter();
}

if (typeof document !== "undefined") init();
