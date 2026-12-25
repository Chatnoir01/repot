import {nextIntervention} from "../learning-engine/tutor.mjs";
import {trainingLessons} from "./training.mjs";
import {readHistory,browserStorage} from "../learning-engine/orchestrator.mjs";
const concepts={f03:"variable",f07:"integer-type",f08:"assignment",f10:"condition",f11:"condition",f12:"condition",f13:"condition",f14:"loop-boundary",f15:"loop-choice",f16:"function-call",f17:"condition"};
for(const l of trainingLessons){if(l.learningConcept)concepts[l.id]=l.learningConcept;else if(Object.hasOwn(concepts,l.parent))concepts[l.id]=concepts[l.parent];}
const labels={"check-declaration":"Vérifie la déclaration et le nom des variables.","inspect-diagnostic":"Relis le diagnostic exact du compilateur.","boundary-comparison":"Compare les valeurs initiales et finales de la boucle.","parallel-trace":"Compare une boucle for et une boucle while.","compare-expected-actual":"Compare la sortie attendue et la sortie réelle.","ask-explanation":"Explique pourquoi ta prédiction diffère du résultat.","counterexample":"Essaie un contre-exemple.","diagnostic":"Vérifie cette notion avec une nouvelle question.","independent-transfer":"Essaie un exercice différent sans indice.","targeted-exercise":"Reprends un exercice ciblé.","syntax-feedback":"Corrige la syntaxe signalée.","delayed-review":"Réévalue cette notion plus tard."};
// Les résultats viennent du journal commun, où Fondations les écrit déjà. L'ancienne clé « devlab-adaptive-v1 »
// n'en était qu'une copie sans nom d'activité : elle n'est plus ni lue ni écrite, et rien ne l'efface.
export const historyFrom=events=>events.filter(e=>Object.hasOwn(concepts,e.activity)&&["prediction","test"].includes(e.kind)).map(e=>({...e,concept:concepts[e.activity]}));
const history=()=>historyFrom(readHistory(browserStorage()));
export function showAdaptiveAdvice(id,event){
 const concept=concepts[id],anchor=document.getElementById("test-explanation");if(!anchor)return;
 let panel=document.getElementById("adaptive-advice");if(!panel){panel=document.createElement("p");panel.id="adaptive-advice";panel.setAttribute("role","status");anchor.after(panel);}
 if(!concept){panel.hidden=true;return;}panel.hidden=false;
 const advice=nextIntervention(concept,history(),event);
 panel.textContent="Coach adaptatif : "+(labels[advice.action]||"Continue la pratique.");
}
export function recordObservation(id,event){
 const concept=concepts[id];if(!concept)return;
 const entry={concept,activity:id,kind:event.kind,passed:event.passed,assisted:event.assisted,observation:event.observation};
 if(event.kind==="compile-error")entry.stderr=String(event.stderr||"").slice(0,500);
 showAdaptiveAdvice(id,entry);
}
