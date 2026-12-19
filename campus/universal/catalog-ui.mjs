import {skills,skillLabel,studyModes,modeCounts,discoveryHref} from "../learning-engine/activity-discovery.mjs";
import {levels,levelLabel} from "../learning-engine/activity-levels.mjs";
import {objectiveFor} from "../play/mission-objectives.mjs";
import {searchLanguages,language} from "./languages.mjs";
import {destinationFor} from "./catalog-routing.mjs";
import {indexReferences,referenceGroups,referenceActions,referenceFiltersFromURL,referenceFilterURL,REFERENCE_PAGE_SIZE} from "./exercism-library.mjs";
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
let records=[];
const referenceControls={language:$("exercise-language"),query:$("exercise-query"),kind:$("exercise-kind"),access:$("exercise-access")};
const format=new Intl.NumberFormat("fr-FR");
function trackOf(record){return record.source.repository.slice(record.source.repository.lastIndexOf("/")+1);}
function exerciseRow(record){
 const item=el("li");item.value=record.number;
 const body=el("div");body.className="collection-exercise";
 const meta=el("span",(record.kind==="concept"?"Concept":"Pratique")+(Number.isInteger(record.difficulty)?" · niveau "+record.difficulty+"/10":""));
 meta.className="collection-meta";
 const links=el("div");links.className="collection-links";
 for(const action of referenceActions(record)){const link=el("a",action.label);link.href=action.href;link.className="collection-practice";links.append(link);}
 const page=el("a","Exercism");page.href="https://exercism.org/tracks/"+trackOf(record)+"/exercises/"+encodeURIComponent(record.slug);page.target="_blank";page.rel="noopener noreferrer";links.append(page);
 const source=el("a","Source MIT");source.href=record.href;source.target="_blank";source.rel="noopener noreferrer";links.append(source);
 body.append(el("strong",record.title),meta,links);item.append(body);return item;
}
function groupFor(id,rows,open){
 const group=el("li");group.className="collection-group";
 const details=el("details");details.id="collection-"+id;details.open=open;
 const summary=el("summary");summary.className="collection-summary";
 const playable=rows.filter(record=>record.localId).length;
 summary.append(el("strong",language(id)?.name||id),el("span",format.format(rows.length)+" ateliers"+(playable?" · "+playable+" leçons guidées":"")));
 const list=el("ol");list.className="collection-exercises";
 const more=el("button");more.type="button";more.className="collection-more";
 let shown=0;
 function addPage(jump=false){
  const next=rows.slice(shown,shown+REFERENCE_PAGE_SIZE);
  for(const record of next)list.append(exerciseRow(record));
  shown+=next.length;
  more.hidden=shown>=rows.length;
  more.textContent="Afficher "+Math.min(REFERENCE_PAGE_SIZE,rows.length-shown)+" exercices de plus";
  if(jump){const firstNew=list.children[shown-next.length];firstNew.querySelector("a")?.focus({preventScroll:true});firstNew.scrollIntoView({block:"nearest",behavior:"auto"});}
 }
 more.addEventListener("click",()=>addPage(true));
 details.addEventListener("toggle",()=>{if(details.open&&!shown)addPage();});
 details.append(summary,list,more);more.hidden=true;
 if(open)addPage();
 group.append(details);return group;
}
function renderReferences(syncURL=false){
 const search=Object.fromEntries(Object.entries(referenceControls).map(([field,node])=>[field,node.value]));
 if(syncURL)window.history.replaceState(window.history.state,"",referenceFilterURL(location.href,search));
 const groups=referenceGroups(records,search),matches=[...groups.values()].flat();
 const root=$("exercise-list");
 const opened=new Set([...root.querySelectorAll("details[open]")].map(node=>node.id));
 root.replaceChildren();
 for(const [id,rows] of groups)root.append(groupFor(id,rows,Boolean(search.language||search.query.trim()||search.access==="local"||opened.has("collection-"+id))));
 if(!records.length)return;
 const playable=matches.filter(r=>r.localId).length;
 $("exercise-count").textContent=matches.length
  ?format.format(matches.length)+" exercices trouvés sur "+format.format(records.length)+" · "+playable+" leçons guidées."
  :"Aucun exercice ne correspond à ces filtres.";
}
function loadCatalogue(){
 const button=$("load-exercises");if(button.hidden||button.disabled)return;
 button.disabled=true;$("exercise-count").textContent="Chargement…";
 return fetch("./exercism-snapshot.json").then(res=>{if(!res.ok)throw Error("HTTP "+res.status);return res.json();}).then(data=>{
  if(data.version!==1||!Array.isArray(data.records)||data.records.length>20000)throw Error("Catalogue invalide");
  records=indexReferences(data.records,localBySource);
  for(const id of referenceGroups(records).keys()){const option=el("option",language(id)?.name||id);option.value=id;$("exercise-language").append(option);}
  const filters=referenceFiltersFromURL(new URL(location.href));
  for(const [field,node] of Object.entries(referenceControls))node.value=node.tagName==="SELECT"&&![...node.options].some(option=>option.value===filters[field])?"":filters[field];
  $("exercise-filters").hidden=false;$("exercise-legend").hidden=false;button.hidden=true;renderReferences();
 }).catch(()=>{$("exercise-count").textContent="Catalogue indisponible. Réessaie.";}).finally(()=>{button.disabled=false;});
}
$("load-exercises").addEventListener("click",loadCatalogue);
let searchTimer=0;
$("exercise-query").addEventListener("input",()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>renderReferences(true),140);});
for(const control of [referenceControls.language,referenceControls.kind,referenceControls.access])control.addEventListener("change",()=>renderReferences(true));
$("exercise-clear").addEventListener("click",()=>{
 clearTimeout(searchTimer);
 for(const control of Object.values(referenceControls))control.value="";
 renderReferences(true);
 referenceControls.query.focus();
});
if(location.hash==="#external-collection"||Object.values(referenceFiltersFromURL(new URL(location.href))).some(Boolean))loadCatalogue();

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
