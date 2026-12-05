import {levelLabel} from "../learning-engine/activity-levels.mjs";
import {courseFor} from "./course.mjs";
import {courseState,stepPosition,traceSnapshot,createTraceMemory,readerAction} from "./course-navigation.mjs";
import {mountReading} from "../essentiel/course-map.mjs";
import {createVisualSession,createVisualElement} from "../labs/visual-engine.mjs";
const visualSessions=new WeakMap();
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
export function mountCourse(root,id,{onContinue=()=>{},onSwitch=()=>{},initial=0,reviewing=false}={}){
 const c=courseFor(id);root.replaceChildren();if(!c)return false;
 let state=courseState(c,initial),full=false;const traceMemory=createTraceMemory();
 const top=el("div","course-top"),title=el("h2","course-title",c.title);title.tabIndex=-1;top.append(el("small","course-eyebrow",reviewing?"COURS · REVOIR LA NOTION":"COURS · AVANT LA PRATIQUE"),title,el("p","course-goal",c.goal),el("p","course-outcome",levelLabel(c.level)+" · Objectif : "+c.objectives[0]));root.append(top);
 const goals=el("details","course-objectives"),list=el("ul","");goals.append(el("summary","","Objectifs et détails de la mission"));for(const objective of c.objectives)list.append(el("li","",objective));goals.append(list);const details=el("details","course-contract");details.append(el("summary","","Prérequis et critères de réussite"));if(c.prerequisites.length){const prereq=el("ul","");for(const p of c.prerequisites){const li=el("li",""),a=el("a","",p.title);a.href=p.href.replace(/^\.\.\//,"");li.append(a);prereq.append(li);}details.append(el("p","","Notions conseillées (non bloquantes) :"),prereq);}else details.append(el("p","","Aucun prérequis obligatoire dans Campus."));details.append(el("p","",c.evidence.quiz),el("p","","Pratique : "+c.evidence.practice),el("p","",c.evidence.limit));goals.append(details);
 const switcher=el("label","course-method"),select=el("select","course-method-select"),methodHint=el("small","course-method-hint");switcher.append(el("span","","Manière d’apprendre"),select,methodHint);select.setAttribute("aria-label","Choisir une manière d’apprendre");
 const content=el("div","course-content");const nav=el("div","course-page-nav"),status=el("p","course-page-status");status.setAttribute("role","status");const meter=el("progress","course-page-meter");meter.setAttribute("aria-label","Étapes du cours");
 const footer=el("div","course-footer"),settings=el("details","course-settings"),settingsTitle=el("summary","","Options du cours");settings.append(settingsTitle);
 const button=(label,cls,fn)=>{const b=el("button",cls,label);b.type="button";b.addEventListener("click",fn);return b;};
 const pick=i=>{state=courseState(c,i);render();onSwitch(i);};
 for(const [i,a] of c.approaches.entries()){const o=el("option","",a.name);o.value=String(i);select.append(o);}select.addEventListener("change",()=>pick(Number(select.value)));
 function focusBlock(){const heading=content.querySelector("h3");heading?.focus({preventScroll:true});heading?.scrollIntoView({block:"nearest",behavior:"auto"});}
 function move(delta){state=courseState(c,state.teacher,stepPosition(state.page,delta,state.total));render();focusBlock();}
 const prev=button("← Précédent","tutor-play-button",()=>move(-1)),next=button("Suivant →","play-primary",()=>move(1)),all=button("Voir tout le cours","play-quiet",()=>{full=!full;render();});all.setAttribute("aria-pressed","false");
 nav.append(prev,next);
 function paintBlock(b,teacher,page){const section=el("section","course-block"),heading=el("h3","",b.title);heading.tabIndex=-1;section.append(heading);
  if(b.type==="text")section.append(el("p","",b.body));
  else if(b.type==="code"){section.append(el("pre","",b.body));if(b.expected)section.append(el("small","course-output","Résultat attendu / illustré :"),el("pre","course-output-code",b.expected));}
  else if(b.type==="steps"){const list=el("ol","course-steps");for(const item of b.items)list.append(el("li","",item));section.append(list);}
  else if(b.type==="trace"){
   section.append(el("small","course-output","Démonstration préparée, pas une exécution réelle."));
   const list=el("ol","course-trace"),traceNav=el("div","course-trace-nav"),traceStatus=el("p","course-page-status");traceStatus.setAttribute("role","status");let frame=traceMemory.get(teacher,page,b.items.length);
   const back=button("←","tutor-play-button",()=>{frame=traceMemory.set(teacher,page,stepPosition(frame,-1,b.items.length),b.items.length);draw();}),forward=button("Étape suivante →","tutor-play-button",()=>{frame=traceMemory.set(teacher,page,stepPosition(frame,1,b.items.length),b.items.length);draw();}),reset=button("Recommencer","play-quiet",()=>{frame=traceMemory.set(teacher,page,0,b.items.length);draw();});
   back.setAttribute("aria-label","Étape précédente de la démonstration");
   function draw(){list.replaceChildren();const snapshot=traceSnapshot(b.items,frame);if(b.items.length){const li=el("li","");li.append(el("strong","",snapshot.caption));const vars=el("div","course-vars");for(const v of snapshot.values){const card=el("div","course-var");card.dataset.change=v.status;card.append(el("code","",v.name+" = "+String(v.value)));if(v.status==="changed")card.append(el("small","","Avant : "+String(v.previous)));else if(v.status==="new")card.append(el("small","","Nouveau dans cet état"));vars.append(card);}li.append(vars);if(snapshot.absent.length)li.append(el("small","course-trace-absent","Non affiché dans cet état : "+snapshot.absent.join(", ")));list.append(li);}traceStatus.textContent="Démonstration "+(frame+1)+" / "+b.items.length;back.disabled=frame===0;forward.disabled=frame===b.items.length-1;}
   traceNav.append(back,forward,reset);section.append(traceStatus,list,traceNav);draw();
  }
  return section;
 }
 function render(){const a=c.approaches[state.teacher];select.value=String(state.teacher);methodHint.textContent=a.subtitle;content.replaceChildren();if(full){for(const [page,b] of a.blocks.entries())content.append(paintBlock(b,state.teacher,page));}else if(state.block)content.append(paintBlock(state.block,state.teacher,state.page));status.textContent=full?"Cours complet · "+state.total+" parties":"Partie "+(state.page+1)+" / "+state.total;meter.max=Math.max(1,state.total);meter.value=full?state.total:state.page+1;prev.disabled=full||state.page===0;next.disabled=full||state.atEnd;all.textContent=full?"Revenir au pas à pas":"Voir tout le cours";all.setAttribute("aria-pressed",String(full));const action=readerAction(state,full);root.dataset.readerAction=action;next.className=action==="next"?"play-primary":"play-quiet";next.hidden=action==="practice";proceed.className=action==="practice"?"play-primary":"play-quiet";proceed.dataset.readerPrimary=String(action==="practice");next.dataset.readerPrimary=String(action==="next");}
 const alternative=button("Expliquer autrement","tutor-play-button course-alternative",()=>{pick((state.teacher+1)%c.approaches.length);content.querySelector("h3")?.scrollIntoView({block:"nearest",behavior:"auto"});});const proceed=button(reviewing?"Revenir à mon exercice":"Passer à l’exercice →","play-primary",()=>onContinue(false));proceed.dataset.courseContinue="true";nav.append(proceed);if(!reviewing){const skip=button("Je connais déjà cette notion","play-quiet",()=>onContinue(true));skip.dataset.courseSkip="true";settings.append(skip);}
 const help=el("div","course-inline-help");help.append(alternative);settings.append(switcher,all,goals);const progress=el("div","course-progress");progress.append(status,meter);root.append(progress,content,nav,help);let session=visualSessions.get(root);if(!session){session=createVisualSession();visualSessions.set(root,session);}const lab=session.get(id,createVisualElement);if(lab)root.append(lab);footer.append(settings);root.append(footer);mountReading(settings,id);render();return true;
}
