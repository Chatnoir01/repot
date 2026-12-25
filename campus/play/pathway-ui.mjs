import {chapterHref,chapterStorageKey,readProgress,reviewState} from "../python/boucles.mjs";
import {nextWaypoint} from "../nox/map-model.mjs";
import {pathModel,chapterDone} from "./pathway.mjs";
import {languages} from "../essentiel/directory.mjs";
import {levelLabel} from "../learning-engine/activity-levels.mjs";
import {visualLabFor} from "../labs/visual-engine.mjs";
import {projectMap} from "../catalog.mjs";
import {leconsDuChapitre} from "../lecon/lecons.mjs";
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const labels={new:"À découvrir",quiz:"Prédiction réussie","prediction-retry":"Prédiction à revoir","quiz-assisted":"Prédiction réussie avec aide",passed:"Tests réussis",practised:"Pratique déclarée",retry:"À retravailler",previous:"À revérifier"};
const predictionLabels={incorrect:"Dernière prédiction incorrecte",assisted:"Dernière prédiction réussie avec aide",independent:"Dernière prédiction réussie sans aide",unqualified:"Dernière prédiction réussie (aide non renseignée)"};
const predictionLabel=item=>predictionLabels[item.prediction]||(item.quiz?"Quiz réussi auparavant":"Quiz à découvrir");
const states=new WeakMap();
function button(label,cls,fn){const b=el("button",cls,label);b.type="button";b.addEventListener("click",fn);return b;}
export function mountPath(root,history,solved,onQuiz,onAdventure,{dueIds=[],onReview=onQuiz,persist=null,initial=null}={}){
 const select=root.querySelector("[data-path-world]"),container=root.querySelector("[data-path-groups]"),next=root.querySelector("[data-path-next]"),summary=root.querySelector("[data-path-summary]"),map=root.querySelector("[data-skill-map]");
 if(!select.options.length)for(const l of languages){const o=el("option","",l.title);o.value=l.id;select.append(o);}
 let state=states.get(root);if(!state){if(initial&&[...select.options].some(o=>o.value===initial.world))select.value=initial.world;state={world:select.value,chapter:initial?.world===select.value?initial.chapter:null,selected:initial?.world===select.value?initial.selected:null,worlds:new Map(),evidence:new Map(),persisted:initial?.world===select.value?JSON.stringify({world:initial.world,chapter:initial.chapter,selected:initial.selected}):null};states.set(root,state);}
 function actions(item,host){host.append(button("Apprendre cette notion","path-play",()=>onQuiz(item.id)));if(item.hasAdventure)host.append(button("Défi libre","path-practice",()=>onAdventure(item.id)));const link=el("a","path-practice",item.mode==="manual"?"Ouvrir le projet":"Coder");link.href=item.id==="web-hero"?"?project=web-hero&mode=guide#studio":item.href;host.append(link);}
 function render({focusNode=false,focusChapter=false}={}){
  const focus=document.activeElement,wasMap=map.contains(focus),focusedId=focus?.dataset?.mapId,focusedChapter=focus?.dataset?.chapterId;
  const p=pathModel(history,solved,select.value,dueIds);if(state.world!==p.language){state.worlds.set(state.world,{chapter:state.chapter,selected:state.selected});state.world=p.language;const saved=state.worlds.get(p.language);state.chapter=saved?.chapter??null;state.selected=saved?.selected??null;}
  root.dataset.world=p.language;
  summary.textContent=p.passed+" tests réussis · "+p.manual+" pratiques déclarées · "+p.quiz+"/"+p.total+" quiz gagnés au moins une fois";
  next.replaceChildren();if(p.next){const rec=p.recommendations[0],item=rec.item;next.dataset.recommendation=rec.kind;next.append(el("small","","PROCHAINE ACTIVITÉ CONSEILLÉE"),el("strong","",item.title),el("p","path-reason",rec.reason));const choices=el("div","path-recommendation-actions");if(rec.action==="code"){const a=el("a","path-practice",item.mode==="manual"?"Pratiquer cette notion":"Ouvrir le code");a.href=item.href;choices.append(a,button("Revoir le cours / laboratoire","path-play",()=>onQuiz(item.id)));}else if(rec.action==="review")choices.append(button("Faire la révision","path-play",()=>onReview(item.id)));else choices.append(button("Commencer cette étape","path-play",()=>onQuiz(item.id)));next.append(choices);if(p.recommendations.length>1){const more=el("details","path-recommendation-more");more.append(el("summary","","Autres activités conseillées"));for(const r of p.recommendations.slice(1)){const line=el("div","");const open=button(r.item.title,"path-practice",()=>{state.chapter=p.groups.find(g=>g.items.some(i=>i.id===r.item.id))?.id;state.selected=r.item.id;render({focusNode:true});});line.append(open,el("p","",r.reason));more.append(line);}next.append(more);}}else{delete next.dataset.recommendation;next.append(el("strong","","Toutes les activités ont été testées ou pratiquées. Tu peux les revoir librement."));}
  if(p.language==="python"){
   let saved;
   try{saved=readProgress(window.localStorage,chapterStorageKey);}catch{}
   const due=saved&&reviewState(saved).status==="due";
   const link=el("a","path-play",due?"Révision disponible · Boucles et totaux":saved?.completed?"Revoir Boucles et totaux":saved?.stage?"Reprendre Boucles et totaux":"Commencer Boucles et totaux");
   link.href=chapterHref;
   const chapter=el("div","path-recommendation-actions");
   chapter.append(link);
   next.append(chapter);
  }
  const previous=state.evidence.get(p.language)||[];
  const current=p.groups.flatMap(g=>g.items);
  state.selected=nextWaypoint(state.selected,previous,current);
  state.evidence.set(p.language,current.map(({id,status})=>({id,status})));
  const g=p.groups.find(g=>g.id===state.chapter&&g.items.some(i=>i.id===state.selected))||p.groups.find(g=>g.items.some(i=>i.id===state.selected))||p.groups.find(g=>g.id===state.chapter)||p.groups.find(g=>g.items.some(r=>r.id===p.next?.id))||p.groups[0];
  map.replaceChildren();if(!g)return;state.chapter=g.id;
  const chapterChanged=state.renderedChapter!==undefined&&state.renderedChapter!==g.id;state.renderedChapter=g.id;clearTimeout(state.enterTimer);
  if(chapterChanged){map.dataset.chapterEnter="";state.enterTimer=setTimeout(()=>{delete map.dataset.chapterEnter},700);}else delete map.dataset.chapterEnter;
  const active=g.items.find(r=>r.id===state.selected)||g.items.find(r=>r.id===p.next?.id)||g.items[0];state.selected=active.id;
  const snapshot=JSON.stringify({world:p.language,chapter:g.id,selected:active.id});
  if(persist&&snapshot!==state.persisted){state.persisted=snapshot;persist({world:p.language,chapter:g.id,selected:active.id});}
  const meter=el("progress","skill-map-meter");meter.max=Math.max(1,p.total);meter.value=p.passed+p.manual;meter.setAttribute("aria-label","Activités testées ou pratiquées");
  const head=el("div","skill-map-head");head.append(el("span","","PARCOURS · "+p.title.toUpperCase()),el("strong","",(p.passed+p.manual)+" / "+p.total+(p.language==="web"?" projets pratiqués":" activités testées ou pratiquées")),meter);map.append(head);
  const chapters=el("div","skill-chapters");chapters.setAttribute("role","group");chapters.setAttribute("aria-label","Choisir un chapitre");for(const [i,chapter] of p.groups.entries()){const b=button("","skill-chapter",()=>{state.chapter=chapter.id;state.selected=null;render({focusChapter:true});});b.dataset.chapterId=chapter.id;b.setAttribute("aria-pressed",String(chapter.id===g.id));const done=chapterDone(chapter);if(done){b.dataset.complete="true";b.setAttribute("aria-label",chapter.title+" — chapitre terminé : chaque étape a un test réussi ou une pratique déclarée");}b.append(el("span","skill-chapter-number",String(i+1).padStart(2,"0")),el("span","skill-chapter-title",chapter.title),el("small","",done?"Terminé · "+chapter.items.length+"/"+chapter.items.length:chapter.completed+"/"+chapter.items.length));chapters.append(b);}const chapterPicker=el("details","skill-chapter-picker");chapterPicker.append(el("summary","","Chapitre "+(p.groups.indexOf(g)+1)+" sur "+p.groups.length+" · "+g.title),chapters);const wholeRoute=p.language==="web";if(!wholeRoute)map.append(chapterPicker);
  let activeStage=null;
  for(const chapter of wholeRoute?p.groups:[g]){
  const chapterPanel=wholeRoute?el("section","skill-route-chapter"):map;if(wholeRoute)chapterPanel.setAttribute("aria-label",chapter.title);
  const title=el("div","skill-stage-head");title.append(el("small","","CHAPITRE "+(p.groups.indexOf(chapter)+1)+" / "+p.groups.length),el("h3","",chapter.title),el("span","",chapter.completed+"/"+chapter.items.length+(wholeRoute?" projets pratiqués":" activités testées ou pratiquées")));if(chapterDone(chapter)){const done=el("p","skill-stage-done","Chapitre terminé.");done.setAttribute("role","status");title.append(done);}chapterPanel.append(title);
  const guides=leconsDuChapitre(p.language,chapter.id);if(guides.length){const bloc=el("div","chapitre-lecons");bloc.append(el("p","","Pour découvrir pas à pas :"));for(const l of guides){const a=el("a","",l.titre+" →");a.href=l.href;bloc.append(a);}chapterPanel.append(bloc);}
  const list=el("ol","skill-route");for(const item of chapter.items){const li=el("li","skill-stage");li.dataset.evidence=item.evidence;const b=button("","skill-node",()=>{state.selected=item.id;render({focusNode:true});});b.dataset.mapId=item.id;b.setAttribute("aria-pressed",String(item.id===active.id));b.setAttribute("aria-expanded",String(item.id===active.id));if(item.id===active.id){b.setAttribute("aria-controls","skill-step-detail");activeStage=li;}b.setAttribute("aria-label","Étape "+item.number+" : "+item.title+" — "+labels[item.evidence]);if(item.id===p.next?.id)b.dataset.recommended="true";const marker=el("span","skill-marker",String(item.number));marker.setAttribute("aria-hidden","true");const copy=el("span","skill-node-copy");copy.append(el("strong","",item.title),el("small","",levelLabel(item.level)+" · "+labels[item.evidence]+(item.id===p.next?.id?" · Conseillée":"")));b.append(marker,copy);li.append(b);list.append(li);}chapterPanel.append(list);if(wholeRoute)map.append(chapterPanel);
  }
  map.dataset.chapter=g.id;map.dataset.world=p.language;map.dataset.waypoint=active.id;
  const panel=el("section","skill-detail");panel.id="skill-step-detail";panel.dataset.selected=active.id;panel.setAttribute("aria-label","Détails de l’étape "+active.number);panel.append(el("small","","ÉTAPE "+active.number+" · "+levelLabel(active.level).toUpperCase()+" · "+labels[active.evidence]),el("h3","",active.title));const objectives=el("ul","skill-objectives");for(const o of active.objectives)objectives.append(el("li","",o));const outcome=wholeRoute&&projectMap[active.id]?.description;if(outcome)panel.append(el("p","skill-project-outcome",outcome));panel.append(objectives);if(!wholeRoute||active.quiz)panel.append(el("p","skill-proof",predictionLabel(active)));
  const extra=el("details","skill-step-extra");extra.append(el("summary","","Prérequis et modalités"));if(active.pendingPrerequisites.length)extra.append(el("p","skill-prereq","Notions conseillées : "+active.pendingPrerequisites.map(x=>x.title).join(" · ")+". Accès libre."));
  extra.append(el("p","skill-proof",active.mode==="manual"?"Aperçu et pratique déclarée, sans test automatique.":"Les quiz et les tests de code sont enregistrés séparément."));
  if(visualLabFor(active.id))extra.append(el("p","skill-visual-note","Laboratoire interactif disponible dans le cours."));const controls=el("div","skill-actions");actions(active,controls);panel.append(controls,extra);activeStage?.append(panel);
  const hadGroups=container.children.length>0,opened=new Set([...container.querySelectorAll("details[open]")].map(d=>d.dataset.group));container.replaceChildren();for(const [i,group] of p.groups.entries()){const d=el("details","path-chapter");d.dataset.group=group.id;d.open=opened.has(group.id)||(!hadGroups&&i===0);d.append(el("summary","",group.title+" · "+group.items.length));const all=el("ul","path-list");for(const item of group.items){const li=el("li","path-node");li.dataset.activity=item.id;const description=el("div","");description.append(el("strong","",item.number+". "+item.title),el("small","",item.label+" · "+predictionLabel(item)+" · "+item.alternatives+" variante"+(item.alternatives===1?"":"s")));const controls=el("div","path-node-actions");actions(item,controls);li.append(description,controls);all.append(li);}d.append(all);container.append(d);}
  if(focusChapter||wasMap&&focusedChapter)chapterPicker.open=true;if(focusNode||wasMap&&focusedId){const node=[...map.querySelectorAll("[data-map-id]")].find(b=>b.dataset.mapId===(focusNode?active.id:focusedId));node?.focus({preventScroll:true});if(focusNode)node?.scrollIntoView({block:"nearest",behavior:"auto"});}else if(focusChapter||wasMap&&focusedChapter){[...map.querySelectorAll("[data-chapter-id]")].find(b=>b.dataset.chapterId===(focusChapter?g.id:focusedChapter))?.focus({preventScroll:true});}
  map.dispatchEvent(new CustomEvent("campus-path-rendered",{bubbles:true}));
 }
 select.onchange=()=>render();render();
}
