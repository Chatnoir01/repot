import {skills,skillLabel,studyModes,modeCounts,discoveryHref} from "../learning-engine/activity-discovery.mjs";
import {levels,levelLabel} from "../learning-engine/activity-levels.mjs";
import {objectiveFor} from "../play/mission-objectives.mjs";
import {searchLanguages,language} from "./languages.mjs";
import {destinationFor,upstreamURL} from "./catalog-routing.mjs";
import {directory as nativeDirectory, languages as nativeLanguages} from "../essentiel/directory.mjs";
import {filterNative,nativePage,PAGE_SIZE,orderNative} from "./native-library.mjs";
import {practiceList} from "../labs/practice.mjs";
import {overview,readHistory,browserStorage,activityState,stateLabel,activities} from "../learning-engine/orchestrator.mjs";
const $=id=>document.getElementById(id);
function el(tag,txt){const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;}
let showAll=false;
function render(){const query=$("query").value.trim();const rows=searchLanguages(query).filter(x=>showAll||query||destinationFor(x.id));$("count").textContent=rows.length+" références";$("languages").replaceChildren();for(const x of rows){const li=el("li"),name=el("strong",x.name),family=el("span",x.family),dest=destinationFor(x.id);li.append(name,family);if(dest){const a=el("a",dest.label);a.href=dest.href;li.append(a);if(dest.experimental)li.append(el("span","Environnement expérimental"));}else li.append(el("span","Référencé · non disponible"));$("languages").append(li);}}
$("query").addEventListener("input",render);$("toggle-languages").addEventListener("click",()=>{showAll=!showAll;$("toggle-languages").setAttribute("aria-pressed",String(showAll));$("toggle-languages").textContent=showAll?"Langages disponibles":"Tous les langages";render();});render();
const localBySource=new Map(practiceList().filter(e=>e.source).map(e=>[e.source.repository+"/tree/"+e.source.commit+"/"+e.source.path,e.id]));
let records=[],trackOrder=[];
const orderIndex=new Map();
const format=new Intl.NumberFormat("fr-FR");
function trackOf(record){return record.source.repository.slice(record.source.repository.lastIndexOf("/")+1);}
function prepare(data){
 records=data.records.filter(r=>r&&typeof r.title==="string"&&typeof r.slug==="string"&&r.status==="discovered"&&upstreamURL(r)&&language(r.language));
 trackOrder=[];const counters=new Map();
 for(const r of records){
  if(!trackOrder.includes(r.language))trackOrder.push(r.language);
  const next=(counters.get(r.language)||0)+1;counters.set(r.language,next);orderIndex.set(r.id,next);
 }
}
function exerciseRow(record){
 const item=el("li");item.value=orderIndex.get(record.id)||1;
 const body=el("div");body.className="collection-exercise";
 const meta=el("span",(record.kind==="concept"?"Concept":"Pratique")+(Number.isInteger(record.difficulty)?" · niveau "+record.difficulty+"/10":""));
 meta.className="collection-meta";
 const links=el("div");links.className="collection-links";
 const local=localBySource.get(upstreamURL(record));
 if(local){const link=el("a","Pratiquer ici");link.href="../labs/index.html?exercise="+local;link.className="collection-practice";links.append(link);}
 const page=el("a","Exercism");page.href="https://exercism.org/tracks/"+trackOf(record)+"/exercises/"+encodeURIComponent(record.slug);page.target="_blank";page.rel="noopener noreferrer";links.append(page);
 const source=el("a","Source MIT");source.href=upstreamURL(record);source.target="_blank";source.rel="noopener noreferrer";links.append(source);
 body.append(el("strong",record.title),meta,links);item.append(body);return item;
}
function groupFor(id,rows,open){
 const group=el("li");group.className="collection-group";
 const details=document.createElement("details");details.id="collection-"+id;details.open=open;
 const summary=document.createElement("summary");summary.className="collection-summary";
 const playable=rows.filter(r=>localBySource.has(upstreamURL(r))).length;
 summary.append(el("strong",language(id)?.name||id),el("span",format.format(rows.length)+" exercices"+(playable?" · "+playable+" praticable"+(playable>1?"s":"")+" ici":" · consultation externe")));
 const list=document.createElement("ol");list.className="collection-exercises";
 for(const record of rows)list.append(exerciseRow(record));
 details.append(summary,list);group.append(details);return group;
}
function renderReferences(){
 const lang=$("exercise-language").value,query=$("exercise-query").value.trim().toLowerCase();
 const matches=records.filter(r=>(!lang||r.language===lang)&&(!query||(r.title+" "+r.slug).toLowerCase().includes(query)));
 const groups=new Map();for(const r of matches){if(!groups.has(r.language))groups.set(r.language,[]);groups.get(r.language).push(r);}
 const root=$("exercise-list");root.replaceChildren();
 for(const [id,rows] of groups)root.append(groupFor(id,rows,!!(query||lang)));
 if(!records.length)return;
 const playable=matches.filter(r=>localBySource.has(upstreamURL(r))).length;
 $("exercise-count").textContent=format.format(matches.length)+" exercices affichés sur "+format.format(records.length)+(playable?" · "+playable+" praticable"+(playable>1?"s":"")+" ici":"")+".";
}
function loadCatalogue(){
 const button=$("load-exercises");button.disabled=true;$("exercise-count").textContent="Chargement…";
 return fetch("./exercism-snapshot.json").then(res=>{if(!res.ok)throw Error("HTTP "+res.status);return res.json();}).then(data=>{
  if(data.version!==1||!Array.isArray(data.records)||data.records.length>20000)throw Error("Catalogue invalide");
  prepare(data);
  for(const id of trackOrder){const option=el("option",language(id)?.name||id);option.value=id;$("exercise-language").append(option);}
  $("exercise-filters").hidden=false;$("exercise-legend").hidden=false;button.hidden=true;renderReferences();
 }).catch(()=>{$("exercise-count").textContent="Catalogue indisponible. Réessaie.";}).finally(()=>{button.disabled=false;});
}
$("load-exercises").addEventListener("click",loadCatalogue);
let searchTimer=0;
$("exercise-query").addEventListener("input",()=>{clearTimeout(searchTimer);searchTimer=setTimeout(renderReferences,140);});
$("exercise-language").addEventListener("change",renderReferences);

const nativeRows=orderNative(nativeDirectory()),storage=browserStorage();
let history=readHistory(storage),nativeLimit=PAGE_SIZE;
const nativeLabels=new Map(nativeLanguages.map(l=>[l.id,l]));
const filterFields={"native-query":"q","native-language":"lang","native-level":"level","native-skill":"skill","native-status":"status"};
const modesRoot=$("native-modes"),modeButtons=new Map();
let selectedMode="";
for(const l of nativeLanguages){const option=el("option",l.title);option.value=l.id;$("native-language").append(option);}
for(const s of skills){const option=el("option",s.label);option.value=s.id;$("native-skill").append(option);}
const allMode={id:"",label:"Toutes",description:"Retrouve toutes les activités Campus, classées par difficulté."};
for(const m of [allMode,...studyModes]){
 const button=el("button");button.type="button";button.dataset.mode=m.id;
 const name=el("strong",m.label),count=el("span");count.className="mode-count";
 button.append(name,count);button.addEventListener("click",()=>{selectedMode=m.id;resetNative();});
 modeButtons.set(m.id,{button,count});modesRoot.append(button);
}
function restoreFilters(){
 const params=new URLSearchParams(location.search);
 selectedMode=studyModes.some(m=>m.id===params.get("mode"))?params.get("mode"):"";
 for(const [id,key] of Object.entries(filterFields)){
  const control=$(id),value=params.get(key)||"";
  control.value=control.tagName==="SELECT"&&![...control.options].some(o=>o.value===value)?"":value.slice(0,200);
 }
}
function saveFilters(){
 const url=new URL(location.href);
 for(const [id,key] of Object.entries(filterFields)){$(id).value?url.searchParams.set(key,$(id).value):url.searchParams.delete(key);}
 selectedMode?url.searchParams.set("mode",selectedMode):url.searchParams.delete("mode");
 try{window.history.replaceState(window.history.state,"",url);}catch{}
}
function filters(){return {language:$("native-language").value,query:$("native-query").value,status:$("native-status").value,level:$("native-level").value,skill:$("native-skill").value};}
function renderNative(){
 const summary=overview(history);
 $("shared-overview").textContent=activities().length+" activités · "+summary.passed+" dernier(s) test(s) réussi(s) · "+summary.retry+" à retravailler · "+summary.practised+" pratique(s) déclarée(s) · "+summary.previous+" à revérifier · "+summary.new+" sans résultat enregistré.";
 const stateFor=id=>activityState(history,id).status,base=filterNative(nativeRows,stateFor,filters()),counts=modeCounts(base);
 for(const [id,{button,count}] of modeButtons){button.setAttribute("aria-pressed",String(id===selectedMode));count.textContent=String(id?counts[id]:base.length);}
 const mode=studyModes.find(m=>m.id===selectedMode)||allMode;
 $("native-mode-description").textContent=mode.description;
 const filtered=selectedMode?base.filter(r=>r.modes.includes(selectedMode)):base;
 const page=nativePage(filtered,nativeLimit),root=$("local-exercises");
 $("native-count").textContent=page.total?String(page.rows.length)+" / "+page.total+" activités affichées":"Aucune activité ne correspond à ces filtres.";
 $("native-empty").hidden=!!page.total;
 root.replaceChildren();
 for(const r of page.rows){
  const li=el("li"),a=el("a",(mode.action||"Ouvrir l’activité")+" →");a.href=discoveryHref(r,selectedMode);a.setAttribute("aria-label",(mode.action||"Ouvrir")+" : "+r.title);li.dataset.language=r.language;li.dataset.activity=r.id;li.dataset.level=r.level;li.dataset.skill=r.skill;
  const lang=nativeLabels.get(r.language),mark=el("span",lang?.mark||r.language);mark.className="practice-mark";mark.setAttribute("aria-hidden","true");
  const head=el("div");head.className="native-card-head";
  const copy=el("div"),meta=el("span",(lang?.title||r.language)+" · "+skillLabel(r.skill));meta.className="practice-meta";
  copy.append(meta,el("strong",r.title));head.append(mark,copy);
  const stamp=el("span",stateLabel(r.status));stamp.className="practice-observation";stamp.dataset.state=r.status;
  const badges=el("div");badges.className="native-badges";
  const difficulty=el("span","N"+(levels.findIndex(l=>l.id===r.level)+1)+" · "+levelLabel(r.level));difficulty.className="native-level";difficulty.dataset.level=r.level;badges.append(difficulty,stamp);
  const objective=objectiveFor(r.id),goal=el("p",objective.objectives[0]);goal.className="native-goal";
  const proof=el("small",r.validation==="manual"?"Aperçu · validation manuelle":"Tests de code disponibles");proof.className="native-proof";
  const pending=r.prerequisites.filter(id=>!["passed","practised"].includes(stateFor(id)));
  if(pending.length){const prereq=el("small","Notions conseillées : "+pending.map(id=>nativeRows.find(x=>x.id===id)?.title||id).join(" · ")+". Accès libre.");prereq.className="native-prereq";li.append(head,badges,goal,proof,prereq,a);}
  else li.append(head,badges,goal,proof,a);
  root.append(li);
 }
 $("native-more").hidden=!page.hasMore;
 $("native-clear").disabled=!selectedMode&&!Object.keys(filterFields).some(id=>$(id).value);
}
function resetNative(){nativeLimit=PAGE_SIZE;saveFilters();renderNative();}
$("native-query").addEventListener("input",resetNative);
for(const id of ["native-language","native-status","native-level","native-skill"])$(id).addEventListener("change",resetNative);
$("native-clear").addEventListener("click",()=>{selectedMode="";for(const id of Object.keys(filterFields))$(id).value="";resetNative();$("native-query").focus();});
$("native-more").addEventListener("click",()=>{const previous=nativeLimit;nativeLimit+=PAGE_SIZE;renderNative();$("local-exercises").children[previous]?.querySelector("a")?.focus({preventScroll:true});});
window.addEventListener("pageshow",()=>{history=readHistory(storage);restoreFilters();renderNative();});
window.addEventListener("popstate",()=>{restoreFilters();nativeLimit=PAGE_SIZE;renderNative();});
restoreFilters();renderNative();

import {applicationList,activityHref,topicNames} from "../learning-engine/universal-applications.mjs";
const directory=$("application-directory");directory.querySelector("summary").textContent="Explorer les "+activities().length+" applications concrètes";function renderApplicationDirectory(){const root=$("application-topics");if(root.childElementCount)return;const entries=applicationList();for(const [topic,title] of Object.entries(topicNames)){const section=el("section"),list=el("ul");section.append(el("h3",title));for(const a of entries.filter(x=>x.topic===topic)){const li=el("li"),link=el("a",a.title+" · "+a.language.toUpperCase());link.href=activityHref(a.id,"subpage");li.append(link,el("span",a.description));list.append(li);}section.append(list);root.append(section);}}
renderApplicationDirectory();
