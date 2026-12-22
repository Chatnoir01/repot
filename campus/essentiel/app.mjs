import {skills,skillLabel} from "../learning-engine/activity-discovery.mjs";
import {levelLabel} from "../learning-engine/activity-levels.mjs";
import {summarizeLearning,nextActivity} from "./dashboard.mjs";
import {directory,languages,searchDirectory} from "./directory.mjs";
import {readingFor} from "./course-map.mjs";
import {courseSources} from "./course-sources.mjs";
import {browserStorage,readHistory,activityState,stateLabel} from "../learning-engine/orchestrator.mjs";
import {nextRemediation,assessmentLabel} from "../learning-engine/remediation.mjs";
import {readReview} from "../play/review.mjs";
import {readPractice} from "../play/adaptive-tutor.mjs";
const $=id=>document.getElementById(id);
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
const rows=directory(),storage=browserStorage();let history=readHistory(storage),selected="",opened=new Set();
const filters=$("language-filters");
for(const skill of skills){const option=el("option",skill.label);option.value=skill.id;$("activity-skill").append(option);}
for(const l of [{id:"",title:"Tous"},...languages]){const b=el("button",l.title);b.type="button";b.dataset.language=l.id;b.addEventListener("click",()=>{selected=l.id;render();});filters.append(b);}
const languageCards=$("learning-language-cards");
const focusLabels={"test-failure":"Test de code à retravailler","compile-failure":"Erreur de compilation à reprendre","prediction-failure":"Prédiction à revoir","review-due":"Révision espacée à faire","historical":"Résultat historique à revérifier"};
function renderRemediation(){
 const section=$("learning-remediation"),root=$("remediation-plan"),focus=$("remediation-focus");
 const plan=nextRemediation(rows.map(r=>r.id),{history,review:readReview(storage),practiceRecords:readPractice(storage),now:Date.now()});
 if(!plan){section.hidden=true;root.replaceChildren();focus.textContent="";return;}
 section.hidden=false;section.dataset.remediationFocus=plan.focus;section.dataset.remediationActivity=plan.activityId;
 const codeReview=plan.steps.some(s=>s.kind==="review"&&s.mode==="code");
 const focusLabel=plan.focus==="review-due"&&codeReview?"Réévaluation espacée à faire":focusLabels[plan.focus]||"Étape à reprendre";
 focus.textContent=focusLabel+" · "+plan.title;
 const meta=el("p",[plan.diagnosis?"Symptôme observé : "+plan.diagnosis.label:"",assessmentLabel(plan.assessment)].filter(Boolean).join(" · "),"remediation-meta");
 const list=el("ol",undefined,"remediation-steps");
 for(const step of plan.steps){
  const li=el("li",undefined,"remediation-step");li.dataset.step=step.kind;if(step.mode)li.dataset.mode=step.mode;
  const copy=el("div",undefined,"remediation-copy");copy.append(el("strong",step.title),el("p",step.reason));
  const actions=el("div",undefined,"remediation-actions");
  if(step.kind==="prerequisite"&&step.lessonHref){const lesson=el("a","Revoir la notion");lesson.href=step.lessonHref;actions.append(lesson);}
  const label=step.kind==="review"?(step.mode==="code"?"Réévaluer":"Faire la révision"):step.kind==="retest"?"Réévaluer":step.kind==="prerequisite"?"Ouvrir le code":"Ouvrir";
  const link=el("a",label);link.href=step.href;actions.append(link);
  li.append(copy,actions);list.append(li);
 }
 root.replaceChildren(meta,list);
}
function renderDashboard(){
 const summary=summarizeLearning(rows,id=>activityState(history,id).status);
 $("learning-progress-summary").textContent=summary.attempted+" / "+summary.total+" activités avec un état enregistré";
 $("learning-progress-bar").max=Math.max(1,summary.total);
 $("learning-progress-bar").value=summary.attempted;
 for(const key of ["passed","retry","new","practised","previous"])$("learning-"+key).textContent=String(summary[key]);
 const next=nextActivity(rows,id=>activityState(history,id).status),start=$("learning-start");
 if(next){start.href=next.row.href;start.textContent=({retry:"Retravailler : ",previous:"Revérifier : ",new:"Découvrir : "})[next.status]+next.row.title;}
 else{start.href="../universal/index.html";start.textContent="Explorer la bibliothèque";}
 languageCards.replaceChildren();
 for(const language of languages){
  const stats=summary.byLanguage[language.id];if(!stats)continue;
  const card=el("button",undefined,"learning-language-card");
  card.type="button";card.dataset.language=language.id;
  const mark=el("span",language.mark,"learning-language-mark");mark.setAttribute("aria-hidden","true");
  card.append(mark,el("strong",language.title),el("span",language.intro,"learning-language-intro"),el("small",stats.total+" activités · "+stats.passed+" tests réussis"));
  card.addEventListener("click",()=>{selected=language.id; $("activity-query").value="";$("activity-level").value="";$("activity-skill").value="";render();$("activity-heading").focus({preventScroll:true});$("activities").scrollIntoView({block:"start"});});
  languageCards.append(card);
 }
 renderRemediation();
}
function render(){
 const query=$("activity-query").value,level=$("activity-level").value,skill=$("activity-skill").value,items=searchDirectory(rows,selected,query).filter(r=>(!level||r.level===level)&&(!skill||r.skill===skill)),root=$("activity-list");
 for(const b of filters.children)b.setAttribute("aria-pressed",String(b.dataset.language===selected));
 $("activity-count").textContent=items.length+" activité"+(items.length===1?"":"s");$("empty").hidden=items.length!==0;root.replaceChildren();
 for(const l of languages){const subset=items.filter(r=>r.language===l.id);if(!subset.length)continue;
 const panel=el("details",undefined,"language-block");panel.dataset.language=l.id;panel.open=!!selected||!!query.trim()||!!level||!!skill||opened.has(l.id);
 panel.addEventListener("toggle",()=>{if(!selected&&!$("activity-query").value.trim()){if(panel.open)opened.add(l.id);else opened.delete(l.id);}});
 const summary=el("summary"),mark=el("span",l.mark,"mark"),info=el("span",undefined,"language-info");mark.setAttribute("aria-hidden","true");info.append(el("span",l.title+" · "+subset.length),el("small",l.intro));summary.append(mark,info);panel.append(summary);
 for(const group of new Set(subset.map(r=>r.group))){const box=el("div",undefined,"group");box.append(el("h3",group));for(const r of subset.filter(x=>x.group===group)){const row=el("div",undefined,"activity-row"),copy=el("div",undefined,"activity-copy"),link=el("a","Ouvrir →");row.dataset.activity=r.id;row.dataset.level=r.level;row.dataset.skill=r.skill;copy.append(el("strong",r.title),el("p",r.description),el("small",levelLabel(r.level)+" · "+skillLabel(r.skill)+" · "+r.type+" · "+stateLabel(activityState(history,r.id).status)));const reading=readingFor(r.id)[0];if(reading){const ref=el("a","Cours : "+reading.title,"reading-link");ref.href=reading.url;ref.target="_blank";ref.rel="noopener noreferrer";copy.append(ref);}link.href=r.href;link.setAttribute("aria-label","Ouvrir : "+r.title);row.append(copy,link);box.append(row);}panel.append(box);}root.append(panel);}
 const courseRoot=$("course-list");courseRoot.replaceChildren();for(const s of courseSources(selected)){const card=el("article",undefined,"course");card.append(el("span",s.locale==="fr"?"Français":"Anglais","dl-tag"),el("h3",s.title),el("p",s.author),el("p",s.topics));const site=el("a","Site du cours"),pdf=el("a","PDF de référence ↗");site.href=s.page;pdf.href=s.pdf;for(const link of [site,pdf]){link.target="_blank";link.rel="noopener noreferrer";}card.append(site,pdf);const d=el("details");d.append(el("summary","Licence et réutilisation"),el("p",s.license),el("p",s.policy),el("p",s.status==="pdf-viewed"?"PDF consulté à la source ; non stocké ici.":"Lien annoncé par l’éditeur ; téléchargement non vérifié."));card.append(d);courseRoot.append(card);}
}
$("activity-query").addEventListener("input",render);$("activity-level").addEventListener("change",render);$("activity-skill").addEventListener("change",render);window.addEventListener("pageshow",()=>{history=readHistory(storage);renderDashboard();render();});renderDashboard();render();