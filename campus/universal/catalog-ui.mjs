import {levelLabel} from "../learning-engine/activity-levels.mjs";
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
for(const l of nativeLanguages){const option=el("option",l.title);option.value=l.id;$("native-language").append(option);}
function renderNative(){
 const summary=overview(history);
 $("shared-overview").textContent=activities().length+" activités · "+summary.passed+" dernier(s) test(s) réussi(s) · "+summary.retry+" à retravailler · "+summary.practised+" pratique(s) déclarée(s) · "+summary.previous+" à revérifier · "+summary.new+" sans résultat enregistré.";
 const filtered=filterNative(nativeRows,id=>activityState(history,id).status,{language:$("native-language").value,query:$("native-query").value,status:$("native-status").value,level:$("native-level").value});
 const page=nativePage(filtered,nativeLimit),root=$("local-exercises");
 $("native-count").textContent=page.total?String(page.rows.length)+" / "+page.total+" activités affichées":"Aucune activité ne correspond à ces filtres.";
 root.replaceChildren();
 for(const r of page.rows){
  const li=el("li"),a=el("a","Ouvrir l’activité →");a.href=r.href;a.setAttribute("aria-label","Ouvrir : "+r.title);li.dataset.language=r.language;li.dataset.activity=r.id;li.dataset.level=r.level;
  const lang=nativeLabels.get(r.language),mark=el("span",lang?.mark||r.language);mark.className="practice-mark";mark.setAttribute("aria-hidden","true");
  const meta=el("span",(lang?.title||r.language)+" · "+r.type);meta.className="practice-meta";
  const desc=el("p",r.description);desc.className="native-description";
  const stamp=el("span",stateLabel(r.status));stamp.className="practice-observation";stamp.dataset.state=r.status;
  const badges=el("div");badges.className="native-badges";
  const difficulty=el("span",levelLabel(r.level));difficulty.className="native-level";difficulty.dataset.level=r.level;badges.append(difficulty,stamp);
  const objective=objectiveFor(r.id),goal=el("p",objective.objectives[0]);goal.className="native-goal";
  li.append(mark,el("strong",r.title),meta,desc,badges,goal,a);root.append(li);
 }
 $("native-more").hidden=!page.hasMore;
 $("native-clear").disabled=!["native-query","native-language","native-level","native-status"].some(id=>$(id).value);
}
function resetNative(){nativeLimit=PAGE_SIZE;renderNative();}
$("native-query").addEventListener("input",resetNative);
for(const id of ["native-language","native-status","native-level"])$(id).addEventListener("change",resetNative);
$("native-clear").addEventListener("click",()=>{for(const id of ["native-query","native-language","native-level","native-status"])$(id).value="";resetNative();$("native-query").focus();});
$("native-more").addEventListener("click",()=>{const previous=nativeLimit;nativeLimit+=PAGE_SIZE;renderNative();$("local-exercises").children[previous]?.querySelector("a")?.focus({preventScroll:true});});
window.addEventListener("pageshow",()=>{history=readHistory(storage);renderNative();});
renderNative();

import {applicationList,activityHref,topicNames} from "../learning-engine/universal-applications.mjs";
const directory=$("application-directory");directory.querySelector("summary").textContent="Explorer les "+activities().length+" applications concrètes";function renderApplicationDirectory(){const root=$("application-topics");if(root.childElementCount)return;const entries=applicationList();for(const [topic,title] of Object.entries(topicNames)){const section=el("section"),list=el("ul");section.append(el("h3",title));for(const a of entries.filter(x=>x.topic===topic)){const li=el("li"),link=el("a",a.title+" · "+a.language.toUpperCase());link.href=activityHref(a.id,"subpage");li.append(link,el("span",a.description));list.append(li);}section.append(list);root.append(section);}}
renderApplicationDirectory();
