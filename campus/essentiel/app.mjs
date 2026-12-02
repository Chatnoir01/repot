import {directory,languages,searchDirectory} from "./directory.mjs";
import {readingFor} from "./course-map.mjs";
import {courseSources} from "./course-sources.mjs";
import {browserStorage,readHistory,activityState,stateLabel} from "../learning-engine/orchestrator.mjs";
const $=id=>document.getElementById(id);
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
const rows=directory(),storage=browserStorage();let history=readHistory(storage),selected="",opened=new Set();
const filters=$("language-filters");
for(const l of [{id:"",title:"Tous"},...languages]){const b=el("button",l.title);b.type="button";b.dataset.language=l.id;b.addEventListener("click",()=>{selected=l.id;render();});filters.append(b);}
function render(){
 const query=$("activity-query").value,items=searchDirectory(rows,selected,query),root=$("activity-list");
 for(const b of filters.children)b.setAttribute("aria-pressed",String(b.dataset.language===selected));
 $("activity-count").textContent=items.length+" activité"+(items.length===1?"":"s");$("empty").hidden=items.length!==0;root.replaceChildren();
 for(const l of languages){const subset=items.filter(r=>r.language===l.id);if(!subset.length)continue;
 const panel=el("details",undefined,"language-block");panel.dataset.language=l.id;panel.open=!!selected||!!query.trim()||opened.has(l.id);
 panel.addEventListener("toggle",()=>{if(!selected&&!$("activity-query").value.trim()){if(panel.open)opened.add(l.id);else opened.delete(l.id);}});
 const summary=el("summary"),mark=el("span",l.mark,"mark"),info=el("span",undefined,"language-info");mark.setAttribute("aria-hidden","true");info.append(el("span",l.title+" · "+subset.length),el("small",l.intro));summary.append(mark,info);panel.append(summary);
 for(const group of new Set(subset.map(r=>r.group))){const box=el("div",undefined,"group");box.append(el("h3",group));for(const r of subset.filter(x=>x.group===group)){const row=el("div",undefined,"activity-row"),copy=el("div",undefined,"activity-copy"),link=el("a","Ouvrir →");row.dataset.activity=r.id;copy.append(el("strong",r.title),el("p",r.description),el("small",r.type+" · "+stateLabel(activityState(history,r.id).status)));const reading=readingFor(r.id)[0];if(reading){const ref=el("a","Cours : "+reading.title,"reading-link");ref.href=reading.url;ref.target="_blank";ref.rel="noopener noreferrer";copy.append(ref);}link.href=r.href;link.setAttribute("aria-label","Ouvrir : "+r.title);row.append(copy,link);box.append(row);}panel.append(box);}root.append(panel);}
 const courseRoot=$("course-list");courseRoot.replaceChildren();for(const s of courseSources(selected)){const card=el("article",undefined,"course");card.append(el("span",s.locale==="fr"?"Français":"Anglais","dl-tag"),el("h3",s.title),el("p",s.author),el("p",s.topics));const site=el("a","Site du cours"),pdf=el("a","PDF de référence ↗");site.href=s.page;pdf.href=s.pdf;for(const link of [site,pdf]){link.target="_blank";link.rel="noopener noreferrer";}card.append(site,pdf);const d=el("details");d.append(el("summary","Licence et réutilisation"),el("p",s.license),el("p",s.policy),el("p",s.status==="pdf-viewed"?"PDF consulté à la source ; non stocké ici.":"Lien annoncé par l’éditeur ; téléchargement non vérifié."));card.append(d);courseRoot.append(card);}
}
$("activity-query").addEventListener("input",render);window.addEventListener("pageshow",()=>{history=readHistory(storage);render();});render();