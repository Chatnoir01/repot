import {stages,explanations,baskets,traceOrder,questionFor,exercises,testProgram,codeResult,readProgress,chapterStorageKey,downloadableCalculator,reviewState,recordReviewResult} from "./boucles.mjs";
import {runLab} from "../labs/sandbox.mjs";
import {bindTextareaIndent,selectCodeLine} from "../editor-keyboard.mjs";

const $=id=>document.getElementById(id);
const host=$("step"),tracker=$("steps");

let storage;
try{storage=window.localStorage;}catch{}
const state=readProgress(storage,chapterStorageKey);
const dateFormat=new Intl.DateTimeFormat("fr-BE",{dateStyle:"long",timeStyle:"short"});
let reviewOpen=false,reviewTimer;
const euros=new Intl.NumberFormat("fr-BE",{style:"currency",currency:"EUR"});
const money=cents=>euros.format(cents/100);
const pythonRows=rows=>"["+rows.map(values=>"("+values.map(value=>JSON.stringify(value)).join(", ")+")").join(", ")+"]";
const call=(exercise,args)=>exercise.functionName+"("+pythonRows(args[0])+")";

function node(tag,text){return Object.assign(document.createElement(tag),{textContent:text??""});}
function button(label,action,primary=false){
 const el=node("button",label);
 el.type="button";
 if(primary)el.className="primary";
 el.addEventListener("click",action);
 return el;
}
function group(...children){
 const box=node("div");box.className="actions";box.append(...children);return box;
}
function title(text){
 const element=node("h2",text);element.tabIndex=-1;element.id="step-title";host.append(element);return element;
}
function nox(title,text){
 const box=node("aside");
 box.className="nox-note";
 const image=node("img");image.src="../nox/nox-v35.webp";image.alt="";
 const message=node("div");message.append(node("strong",title),node("p",text));
 box.append(image,message);
 return box;
}
function status(){
 const out=node("div");out.className="feedback";out.setAttribute("role","status");out.tabIndex=-1;return out;
}
function save(){
 try{
  if(!storage)throw Error();
  storage.setItem(chapterStorageKey,JSON.stringify(state));
  $("save-status").textContent="Progression et code conservés sur cet appareil.";
 }catch{
  $("save-status").textContent="Stockage local indisponible. Garde cette page ouverte pour conserver ta progression.";
 }
}
function next(){
 state.stage++;save();render(true);
}

function explain(){
 title("Comment un total se construit");
 const pane=node("div");pane.setAttribute("aria-live","polite");
 function paint(){
  const item=explanations[state.method];
  pane.replaceChildren(nox(item.title,item.text),node("pre",item.code));
 }
 paint();
 host.append(pane,group(button("Expliquer autrement",()=>{
  state.method=(state.method+1)%explanations.length;save();paint();
 }),button("Manipuler la boucle →",next,true)));
}

function manipulate(){
 title("Suis le total au fil de la boucle");
 host.append(nox("Nox","Fais avancer la boucle jusqu’au bout sur une commande, puis essaie le cas vide. Regarde ce que le total vaut quand aucun tour ne s’exécute."));
 const label=node("label","Commande à observer");label.htmlFor="basket";
 const pick=node("select");pick.id="basket";
 for(const [index,basket] of baskets.entries()){
  const option=node("option",basket.label);option.value=index;pick.append(option);
 }
 const tableWrap=node("div");tableWrap.className="table-scroll";
 const result=status();
 let step=0,withItems=false,empty=false;
 const advance=button("Avancer d’un tour ↓",()=>{step++;draw();},true);
 const reset=button("Reprendre au début",()=>{step=0;draw();});
 const go=button("Faire le premier exercice →",next,true);
 function draw(){
  const rows=traceOrder(baskets[Number(pick.value)].rows),table=node("table"),head=node("thead"),tr=node("tr");
  table.append(node("caption","Montant de chaque ligne et total après le tour"));
  for(const name of ["Tour","Prix unitaire","Quantité","Total après le tour"]){
   const th=node("th",name);th.scope="col";tr.append(th);
  }
  head.append(tr);table.append(head);
  const body=node("tbody");
  for(const [index,item] of rows.entries()){
   const row=node("tr");
   for(const value of [index+1,money(item.price),item.quantity,index<step?money(item.after):"—"])row.append(node("td",value));
   body.append(row);
  }
  table.append(body);
  tableWrap.replaceChildren(rows.length?table:node("p","Cette commande ne contient aucune ligne."));
  const done=step===rows.length;
  if(done&&rows.length)withItems=true;
  if(!rows.length)empty=true;
  result.textContent=(done?"Boucle terminée. ":"Avant le prochain tour. ")+"Total actuel "+money(rows[step-1]?.after??0)+".";
  advance.disabled=done;
  reset.disabled=step===0;
  go.disabled=!(withItems&&empty);
 }
 pick.addEventListener("change",()=>{step=0;draw();});
 host.append(group(label,pick),tableWrap,result,group(advance,reset,go));
 draw();
}

function exercise(){
 title("Prédis le total");
 const question=questionFor(state.mistakes);
 const source="lignes = "+pythonRows(question.rows)+"\n"+explanations[0].code;
 const choices=node("div");choices.className="choices";choices.setAttribute("role","group");choices.setAttribute("aria-label","Choisir un total");
 const feedback=status(),actions=group();
 let choice=null;
 const verify=button("Vérifier",()=>{
  for(const item of choices.children)item.disabled=true;
  verify.disabled=true;
  const correct=choice===question.correct;
  feedback.dataset.result=correct?"passed":"failed";
  const values=traceOrder(question.rows);
  const calculation=values.map(row=>money(row.after-row.before)).join(" + ");
  feedback.textContent=(correct?"Oui. ":"Reprenons chaque ligne. ")+calculation+" = "+money(values.at(-1).after)+".";
  if(correct){
   actions.append(button("Construire le calculateur →",next,true));
  }else{
   state.mistakes++;state.method=(state.method+1)%explanations.length;save();
   const tryAgain=button("Essayer un autre exemple →",()=>render(true),true);
   tryAgain.disabled=true;
   const review=button("Expliquer autrement",()=>{
    const item=explanations[state.method];
    feedback.after(nox(item.title,item.text),node("pre",item.code));review.disabled=true;tryAgain.disabled=false;
   });
   actions.append(review,tryAgain);
  }
  feedback.focus();
 },true);
 verify.disabled=true;
 for(const [index,answer] of question.options.entries()){
  const opt=button(money(answer),()=>{
   choice=index;verify.disabled=false;
   for(const item of choices.children)item.setAttribute("aria-pressed",String(item===opt));
  });
  opt.setAttribute("aria-pressed","false");choices.append(opt);
 }
 host.append(node("p","Quel montant garde total après le dernier tour ?"),node("pre",source),choices,feedback,actions);
 actions.append(verify);
}

function showLine(output,editor,line){
 if(Number.isSafeInteger(line)&&line>0&&line<=editor.value.split("\n").length){
  output.append(group(button("↳ Aller à la ligne "+line,()=>selectCodeLine(editor,line))));
 }
}

function workspace(id){
 const project=id==="project",recall=id==="review",task=exercises[id];
 title(task.title);
 host.append(node("p",task.mission),node("pre",task.example));
 if(project)host.append(nox("Nox · Ouvre le calculateur","À chaque passage, le montant de la ligne doit rejoindre le total. La ligne de départ à modifier est à l’intérieur de for."));
 else host.append(node("p","Écris ta propre solution avant de voir la correction des tests."));
 const label=node("label","Code Python");label.htmlFor="editor";
 const editor=node("textarea");editor.id="editor";editor.maxLength=12000;editor.spellcheck=false;editor.autocapitalize="off";
 editor.value=state.drafts[id]??task.starter;
 bindTextareaIndent(editor,"    ");
 const keys=node("p","Tab indente de 4 espaces. Échap puis Tab quitte l’éditeur.");keys.className="keyboard";
 const output=status(),tools=group();
 const back=recall?button("Reprendre plus tard",()=>{reviewOpen=false;render(true);}):null;
 let active=null,committed=false;
 editor.addEventListener("input",()=>{
  state.drafts[id]=editor.value;save();
  if(!active)output.replaceChildren();
 });
 const stop=button("Arrêter",()=>active?.abort());stop.hidden=true;
 const run=button("Vérifier mon code",async()=>{
  if(active||committed)return;
  const source=editor.value;
  if(!source.trim()){output.textContent="Écris ta fonction avant de lancer les tests.";editor.focus();return;}
  active=new AbortController();
  run.disabled=true;editor.readOnly=true;stop.hidden=false;if(back)back.disabled=true;
  delete output.dataset.result;output.textContent="Chargement du moteur Python…";
  try{
   const result=await runLab($("runtime"),"python",testProgram(task,source),{
    signal:active.signal,onPhase:()=>{output.textContent="Exécution des cas de test…";}
   });
   const checks=codeResult(task,result);
   if(!checks){
    const error=result.error??"";
    output.replaceChildren(node("p",error==="Exécution interrompue."?"Exécution interrompue. Ton code est conservé.":"La vérification n’a pas abouti. Consulte le message du moteur et relance le test."));
    if(error){const detail=node("pre",error);detail.className="terminal";output.append(detail);}
    if(!recall&&/IndentationError|TabError/.test(error))output.append(nox("Nox · Vérifie le retrait","Place quatre espaces après def et quatre espaces de plus dans le bloc for."));
    const sourceLines=[...error.matchAll(/File "<exec>", line (\d+)/g)].map(match=>Number(match[1]));
    showLine(output,editor,sourceLines.filter(line=>line<=source.split("\n").length).at(-1));
    return;
   }
   if(recall){recordReviewResult(state,checks);save();}
   else if(!project){state.transferAttempts++;save();}
   const failed=checks.find(test=>!test.ok);
   const count=checks.filter(check=>check.ok).length;
   output.dataset.result=failed?"failed":"passed";
   const list=node("ul");
   for(const check of checks)list.append(node("li",check.label+" · "+call(task,check.args)+" · attendu "+check.expected+", obtenu "+JSON.stringify(check.actual)+(check.ok?" ✓":"")));
   output.replaceChildren(node("strong",count+"/"+checks.length+" tests réussis"),list);
   if(failed){
    output.append(nox("Nox · Reprends ce cas",failed.help));
   }else if(project){
    committed=true;
    state.drafts.project=source;save();
    output.append(node("p","Ton calculateur fonctionne sur les quatre commandes de test."),
     group(button("Télécharger mon calculateur",()=>download(source)),
      button("Passer au défi inventaire →",next,true)));
   }else if(recall){
    committed=true;
    output.append(node("p","Révision réussie. Tu as réutilisé la boucle et le total dans un nouveau contexte."),
     group(button("Voir le bilan de la révision →",()=>{reviewOpen=false;render(true);},true)));
   }else{
    committed=true;state.completed=true;state.completedAt=Date.now();save();
    output.append(node("p",state.transferAttempts===1?"Tu as réussi le défi dès le premier essai évalué.":"Tu as réussi le défi après avoir utilisé les retours des tests."),
     group(button("Voir le bilan du chapitre →",()=>render(true),true)));
   }
  }catch{
   output.textContent="Le moteur n’a pas répondu. Tu peux relancer sans perdre ton code.";
  }finally{
   active=null;run.disabled=committed;editor.readOnly=committed;stop.hidden=true;if(back)back.disabled=false;output.focus();
  }
 },true);
 tools.append(run,stop);
 if(project){
  const locate=button("↳ Montrer où écrire",()=>{
   const line=editor.value.split("\n").findIndex(text=>text.includes("# Ajoute le montant"));
   if(line>=0)selectCodeLine(editor,line+1);
   else{editor.focus();}
  });
  const answer=node("details");
  answer.append(node("summary","Voir un corrigé"),node("pre",task.solution));
  answer.addEventListener("toggle",()=>{if(answer.open&&!committed){state.projectAssisted=true;save();}});
  host.append(label,editor,keys,tools,output,group(locate),answer);
 }else host.append(label,editor,keys,tools,output);
 if(back)host.append(group(back));
}

function download(source){
 const link=node("a"),url=URL.createObjectURL(new Blob([downloadableCalculator(source)],{type:"text/x-python;charset=utf-8"}));
 link.href=url;link.download="calculateur_commande.py";document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function reviewPanel(){
 const review=reviewState(state);
 const panel=node("section");panel.className="review-panel";panel.setAttribute("aria-labelledby","review-title");
 const heading=node("h3","Revoir la boucle à froid");heading.id="review-title";panel.append(heading);
 if(review.status==="waiting"){
  panel.append(node("p","Reviens le "+dateFormat.format(review.dueAt)+". Tu auras un nouveau problème à résoudre à partir de sa seule consigne."));
  reviewTimer=setTimeout(()=>render(),Math.max(1,review.dueAt-Date.now()));
 }else if(review.status==="due"){
  panel.append(node("p",state.reviewAttempts?"Ton brouillon est conservé. Tu peux reprendre les tests.":"Deux jours ont passé. Utilise ce dont tu te souviens pour traiter le nouveau problème."));
  panel.append(button(state.reviewAttempts?"Reprendre la révision →":"Faire la révision →",()=>{reviewOpen=true;render(true);},true));
 }else if(review.status==="passed"){
  const first=state.reviewFirstScore;
  panel.append(node("p","Révision réussie le "+dateFormat.format(state.reviewPassedAt)+". Premier essai évalué "+first+"/"+exercises.review.cases.length+" · "+state.reviewAttempts+" essai"+(state.reviewAttempts===1?"":"s")+"."));
 }
 return panel;
}
function summary(){
 title("Chapitre terminé");
 host.append(nox("Nox · Ce que tu viens de réutiliser","Tu as parcouru une liste, calculé une valeur pour chaque ligne et accumulé le résultat. Tu as appliqué la même structure au prix d’une commande et aux quantités disponibles dans un stock."));
 const list=node("ul");
 list.append(node("li","Prédiction réussie"+(state.mistakes?" après reformulation.":" du premier coup.")),
  node("li","Calculateur validé sur quatre cas."+(state.projectAssisted?" Le corrigé a été ouvert.":"")),
  node("li","Inventaire validé sur quatre cas"+(state.transferAttempts===1?" dès le premier essai évalué.":" après plusieurs essais évalués.")));
 const back=node("a","Retour au parcours Python →");back.href="../index.html?pathLang=python#path-title";
 host.append(list,reviewPanel(),node("p","Après le téléchargement, utilise ces arguments pour essayer une autre commande."),node("pre","python calculateur_commande.py 300:2 400:1"),group(button("Télécharger mon calculateur",()=>download(state.drafts.project??exercises.project.solution)),back));
}

function render(focus=false){
 clearTimeout(reviewTimer);
 tracker.replaceChildren();
 for(const [index,stage] of stages.entries()){
  const item=node("li",stage);
  if(index===state.stage&&!state.completed)item.setAttribute("aria-current","step");
  if(index<state.stage||state.completed)item.dataset.done="true";
  tracker.append(item);
 }
 host.replaceChildren();
 const views=[explain,manipulate,exercise,()=>workspace("project"),()=>workspace("transfer")];
 const view=reviewOpen?()=>workspace("review"):state.completed?summary:views[state.stage];
 view();
 if(focus)$("step-title").focus();
}

if(state.completed&&state.completedAt===null){state.completedAt=Date.now();save();}
window.addEventListener("pageshow",event=>{if(event.persisted&&state.completed&&!reviewOpen)render();});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&state.completed&&!reviewOpen)render();});
render();
