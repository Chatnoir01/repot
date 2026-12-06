import {skills,skillLabel,studyModes,modeCounts,discoveryHref} from "../learning-engine/activity-discovery.mjs";
import {levels,levelLabel} from "../learning-engine/activity-levels.mjs";
import {objectiveFor} from "../play/mission-objectives.mjs";
import {searchLanguages,language} from "./languages.mjs";
import {destinationFor,filterReferences,upstreamURL} from "./catalog-routing.mjs";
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
let records=[],offset=0;
function renderReferences(reset=false){if(reset)offset=0;const matches=filterReferences(records,{language:$("exercise-language").value,query:$("exercise-query").value});$("exercise-count").textContent=matches.length+" références externes";if(reset)$("exercise-list").replaceChildren();for(const r of matches.slice(offset,offset+30)){const li=el("li"),url=upstreamURL(r);li.append(el("strong",r.title),el("span",(language(r.language)?.name||r.language)+" · "+(r.kind==="concept"?"Concept":"Pratique")));if(url){const a=el("a","Voir chez Exercism");a.href=url;a.target="_blank";a.rel="noopener noreferrer";li.append(a);const local=localBySource.get(url);if(local){const localLink=el("a","Pratiquer dans DEV/LAB");localLink.href="../labs/index.html?exercise="+local;li.append(localLink);}}$("exercise-list").append(li);}offset+=30;$("more").hidden=offset>=matches.length;}
$("load-exercises").addEventListener("click",async()=>{const btn=$("load-exercises");btn.disabled=true;$("exercise-count").textContent="Chargement…";try{const res=await fetch("./exercism-snapshot.json");if(!res.ok)throw Error("HTTP "+res.status);const data=await res.json();if(data.version!==1||!Array.isArray(data.records)||data.records.length>20000)throw Error("Catalogue invalide");records=data.records.filter(r=>r&&typeof r.title==="string"&&typeof r.slug==="string"&&upstreamURL(r)&&language(r.language));for(const id of [...new Set(records.map(r=>r.language))].sort()){const opt=el("option",language(id).name);opt.value=id;$("exercise-language").append(opt);}$("exercise-filters").hidden=false;btn.hidden=true;renderReferences(true);}catch(e){$("exercise-count").textContent="Catalogue indisponible. Réessaie.";}finally{btn.disabled=false;}});
$("exercise-query").addEventListener("input",()=>renderReferences(true));$("exercise-language").addEventListener("change",()=>renderReferences(true));$("more").addEventListener("click",()=>renderReferences());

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
