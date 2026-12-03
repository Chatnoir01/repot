import {nextIntervention} from "../learning-engine/tutor.mjs";
import {trainingLessons} from "./training.mjs";
const KEY="devlab-adaptive-v1";
const concepts={f03:"variable",f07:"integer-type",f08:"assignment",f10:"condition",f11:"condition",f12:"condition",f13:"condition",f14:"loop-boundary",f15:"loop-choice",f16:"function-call",f17:"condition"};
for(const l of trainingLessons){if(l.learningConcept)concepts[l.id]=l.learningConcept;else if(Object.hasOwn(concepts,l.parent))concepts[l.id]=concepts[l.parent];}
const labels={"check-declaration":"Vérifie la déclaration et le nom des variables.","inspect-diagnostic":"Relis le diagnostic exact du compilateur.","boundary-comparison":"Compare les valeurs initiales et finales de la boucle.","parallel-trace":"Compare une boucle for et une boucle while.","compare-expected-actual":"Compare la sortie attendue et la sortie réelle.","ask-explanation":"Explique pourquoi ta prédiction diffère du résultat.","counterexample":"Essaie un contre-exemple.","diagnostic":"Vérifie cette notion avec une nouvelle question.","independent-transfer":"Essaie un exercice différent sans indice.","targeted-exercise":"Reprends un exercice ciblé.","syntax-feedback":"Corrige la syntaxe signalée.","delayed-review":"Réévalue cette notion plus tard."};
let history=[];
try{const raw=JSON.parse(localStorage.getItem(KEY)||"[]");if(Array.isArray(raw))history=raw.filter(e=>e&&typeof e.concept==="string"&&["prediction","test","compile-error"].includes(e.kind)).slice(-300);}catch{}
let persisted=true;
export function showAdaptiveAdvice(id,event){
 const concept=concepts[id],anchor=document.getElementById("test-explanation");if(!anchor)return;
 let panel=document.getElementById("adaptive-advice");if(!panel){panel=document.createElement("p");panel.id="adaptive-advice";panel.setAttribute("role","status");anchor.after(panel);}
 if(!concept){panel.hidden=true;return;}panel.hidden=false;
 const advice=nextIntervention(concept,history,event);
 panel.textContent="Coach adaptatif : "+(labels[advice.action]||"Continue la pratique.")+(persisted?"":" (mémoire non sauvegardée)");
}
export function recordObservation(id,event){
 const concept=concepts[id];if(!concept)return;
 const entry={concept,kind:event.kind,passed:event.passed,assisted:event.assisted};
 if(event.kind==="compile-error")entry.stderr=String(event.stderr||"").slice(0,500);
 showAdaptiveAdvice(id,entry);
 history.push(entry);history=history.slice(-300);
 try{localStorage.setItem(KEY,JSON.stringify(history));persisted=true;}catch{persisted=false;}

}
