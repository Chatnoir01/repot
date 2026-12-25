import {chapterHref} from "../python/boucles.mjs";
import {courseFor} from "./course.mjs";
import {formativeQuestion,formativeResult} from "./formative-check.mjs";
import {createVisualElement} from "../labs/visual-engine.mjs";
import {emitNox} from "../nox/events.mjs";
import {paintChoice,markChoice} from "./exercise-choice.mjs";

const el=(tag,cls="",text)=>{
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(text!==undefined)node.textContent=text;
 return node;
};

export function learningExerciseRoute(correct,attempt){
 if(correct)return "complete";
 return attempt>=1?"support-or-later":"support";
}

export function mountLearningFlow(root,id,{practiceHref,onDone}){
 const course=courseFor(id);
 const lab=createVisualElement(id);
 if(!course||!lab||!formativeQuestion(id,0))return false;
 const phases=["Comprendre","Manipuler","S’exercer"];
 let phase=0,method=0,attempt=0,manipulated=false,reviewed=false,reviewMethod=0;
 let answer=null,choice=null;
 const button=(label,cls,fn)=>{
  const b=el("button",cls,label);b.type="button";b.addEventListener("click",fn);return b;
 };
 const nextStep=()=>{phase++;render(true);};

 function currentQuestion(){return formativeQuestion(id,method,attempt);}
 function describe(container){
  const approach=course.approaches[method];
  const text=approach.blocks.find(block=>["text","reasoning","steps"].includes(block.type));
  const code=approach.blocks.find(block=>block.type==="code");
  const trace=approach.blocks.find(block=>block.type==="trace");
  container.append(el("small","learning-flow-method",approach.name));
  if(text)container.append(el("p","",text.body||text.items[0]));
  if(code)container.append(el("pre","",code.body));
  if(trace){
   const lines=trace.items.slice(0,3).map(frame=>frame.caption).join("\n");
   container.append(el("pre","",lines));
  }
 }
 function render(focus=false){
  root.replaceChildren();
  const panel=el("section","learning-flow");
  panel.dataset.phase=["explain","manipulate","exercise"][phase];
  const tracker=el("ol","learning-flow-tracker");
  tracker.setAttribute("aria-label","Étapes de la notion");
  for(const [index,label] of phases.entries()){
   const item=el("li","",(index+1)+". "+label);
   if(index===phase)item.setAttribute("aria-current","step");
   if(index<phase)item.dataset.complete="true";
   tracker.append(item);
  }
  const title=el("h2","course-title",course.title);title.tabIndex=-1;
  const section=el("div","learning-flow-content"),dock=el("div","quai-exercice");
  panel.append(tracker,title,section);
  root.append(panel);
  const primary=(label,fn)=>button(label,"play-primary",fn);

  if(phase===0){
   describe(section);
   section.append(button("Expliquer autrement","play-quiet",()=>{method=(method+1)%course.approaches.length;render(true);}),primary("Manipuler l’exemple →",nextStep));
   emitNox("mission","lesson",{title:"Commençons ensemble",body:course.objectives[0]});
  }
  if(phase===1){
   section.append(el("p","","Essaie un contrôle du modèle et observe ce que ton action change."));
   lab.open=true;
   section.append(lab);
   const go=primary("Premier exercice →",nextStep);go.disabled=!manipulated;
   go.dataset.learningExercise="true";
   section.append(go);
   emitNox("mission","mission",{title:"À toi de manipuler",body:"Change une valeur ou fais avancer le modèle, puis regarde ce qui se passe."});
  }
  if(phase===2){
   const q=currentQuestion();
   section.append(el("small","learning-flow-method","Exercice "+(attempt+1)),el("pre","",q.code),el("h3","",q.question));
   const options=el("div","play-options");
   options.setAttribute("role","group");
   options.setAttribute("aria-label","Réponses proposées");
   const verify=primary("Vérifier",()=>{
    if(choice===null||answer)return;
    answer=formativeResult(q,choice);
    render();
    root.querySelector(".learning-flow-feedback")?.focus({preventScroll:true});
   });
   verify.disabled=choice===null;
   for(const [index,option] of q.options.entries()){
    const b=button(option,"play-option",()=>{
     choice=index;reviewMethod=method;
     for(const child of options.children)child.setAttribute("aria-pressed",String(child===b));
     verify.disabled=false;
    });
    paintChoice(b,index,option);
    b.setAttribute("aria-pressed",String(index===choice));
    b.disabled=!!answer;
    if(answer&&index===q.correct)markChoice(b,"correct");
    else if(answer&&index===choice)markChoice(b,"incorrect");
    options.append(b);
   }
   section.append(options);
   if(!answer)section.append(verify);
   else{
    const feedback=el("div","play-feedback learning-flow-feedback");
    feedback.dataset.result=answer.correct?"correct":"incorrect";
    feedback.tabIndex=-1;
    feedback.setAttribute("role","status");
    feedback.append(el("strong","",answer.correct?"Bonne réponse.":"Regarde le résultat attendu."),el("p","",answer.explanation));
    section.append(feedback);
    const route=learningExerciseRoute(answer.correct,attempt);
    if(route==="complete"){
     const practice=el("a","play-quiet","Pratiquer dans l’atelier →");
     practice.href=practiceHref;
     section.append(primary("Continuer →",()=>onDone({correct:true,assisted:attempt>0})),practice);
     if(id==="python-stock"){
      const chapter=el("a","play-quiet","Construire un calculateur avec les boucles →");
      chapter.href=chapterHref;
      section.append(chapter);
     }
     emitNox("mission","practice-correct",{title:"Tu peux avancer",body:attempt?"Tu as réussi le nouvel exemple.":"Tu as réussi du premier coup. Tu peux appliquer la notion dans l’atelier ou continuer."});
    }else{
     if(reviewed){
      const another=el("div","learning-flow-other");describe(another);section.append(another);
     }
     // One evident action at a time: read another explanation, then try a new exercise.
     const explain=button("Expliquer autrement",reviewed?"play-quiet":"play-primary",()=>{
      // Keep the original question visible with its feedback until the next exercise.
      reviewed=true;
      const nextMethod=(reviewMethod+1)%course.approaches.length;
      reviewMethod=nextMethod;
      const another=section.querySelector(".learning-flow-other")||el("div","learning-flow-other");
      const previous=method;
      method=nextMethod;
      another.replaceChildren();describe(another);
      method=previous;
      dock.before(another);
      retry.disabled=false;retry.hidden=false;explain.className="play-quiet";
      another.scrollIntoView({block:"center",behavior:"auto"});
      emitNox("mission","help",{title:"Essayons autrement",body:"Regarde cette autre façon de comprendre la notion, puis essaie sur de nouvelles valeurs."});
     });
     const retry=primary("Nouvel exercice →",()=>{attempt++;method=reviewMethod;choice=null;answer=null;reviewed=false;render(true);});
     retry.dataset.learningRetry="true";retry.disabled=retry.hidden=!reviewed;section.append(retry,explain);explain.dataset.dock="true";
     if(route==="support-or-later")section.append(button("Revoir cette notion plus tard","play-quiet",()=>onDone({correct:false,assisted:true})));
     emitNox("mission","practice-incorrect",{title:"On reprend ensemble",body:"Compare ta réponse au résultat, puis ouvre l’autre explication avant de réessayer."});
    }
   }
   if(!answer)emitNox("mission","mission",{title:"Essaie par toi-même",body:"Observe cet exemple et choisis le résultat qui correspond au code."});
  }
  // The action and its correction stay together, in reach, whatever the length of the lesson.
  for(const part of [section.querySelector(".learning-flow-feedback"),...section.querySelectorAll(":scope>:is(.play-primary,[data-dock])")])if(part)dock.append(part);
  section.append(dock);
  if(focus){title.focus({preventScroll:true});title.scrollIntoView({block:"start",behavior:"auto"});}
 }
 function markManipulated(event){
  const control=event.target.closest?.("button,input,select,textarea");
  if(!control||control.disabled||control.matches("[data-visual-reset]")||event.type==="click"&&control.tagName!=="BUTTON")return;
  manipulated=true;
  const go=root.querySelector("[data-learning-exercise]");
  if(go)go.disabled=false;
 }
 for(const type of ["click","input","change"])lab.addEventListener(type,markManipulated);
 render();
 return true;
}
