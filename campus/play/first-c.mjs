import {runCWorker} from "../runner.mjs";
import {lessons} from "../fondations/curriculum.mjs";
import {browserStorage,observe} from "../learning-engine/orchestrator.mjs";

const lesson=lessons.find(x=>x.id==="f01"), expected=lesson.tests[0].expected;
const $=id=>document.getElementById("first-c-"+id);
let phase="observe", current=null, assisted=false, revision=0;
function paint(){
 for(const item of document.querySelectorAll("[data-step]")){
  if(item.dataset.step===phase)item.setAttribute("aria-current","step");
  else item.removeAttribute("aria-current");
  item.toggleAttribute("data-completed",phase!=="observe"&&item.dataset.step==="observe"||phase==="done"&&item.dataset.step==="try");
 }
 $("run").disabled=!!current;$("test").disabled=!!current;
 $("run").hidden=phase!=="observe";$("test").hidden=phase==="observe";$("stop").hidden=!current;
 $("next").hidden=phase!=="done";
}
function feedback(message){$("coach").textContent=message;}
function output(message,status=""){const el=$("output");el.textContent=message;el.dataset.result=status;}
function startChallenge(){
 phase="try";$("challenge").hidden=true;
 $("goal").replaceChildren("À toi : modifie le programme pour afficher exactement ",Object.assign(document.createElement("code"),{textContent:expected}),".");
 feedback("Change seulement le message entre les guillemets, puis vérifie ton code.");
 paint();$("code").focus({preventScroll:true});
}
async function run(){
 if(current)return;
 const source=$("code").value,runRevision=revision;
 if(!source.trim()){feedback("Écris un programme avant de le lancer.");$("code").focus();return;}
 const testing=phase!=="observe",controller=new AbortController();current=controller;
 output("Compilation en cours…");feedback("Le compilateur exécute ton programme, sans simuler la sortie.");paint();
 try{
  const result=await runCWorker([{source,stdin:""}],28000,controller.signal);
  if(controller.signal.aborted){output("Exécution arrêtée.");feedback("Ton code est toujours là. Tu peux relancer.");return;}
  if(runRevision!==revision){output("Le code a changé pendant l’exécution.");feedback("Relance pour vérifier la version affichée.");return;}
  const entry=result.results?.[0];
  if(!result.ok||!entry?.ok||entry.exitCode!==0){
   output(entry?.stderr||result.error||"Le programme s’est arrêté avant de produire un résultat.","error");
   feedback("Lis le message du terminal. Vérifie les guillemets et le point-virgule, puis réessaie.");
   return;
  }
  output(entry.stdout||"(Aucune sortie)");
  if(!testing){
   $("challenge").hidden=false;
   feedback("Le terminal affiche le texte envoyé par printf. À toi de le changer.");
   return;
  }
  const passed=String(entry.stdout??"").replace(/\r\n/g,"\n").replace(/\n$/,"")===expected;
  const saved=observe(browserStorage(),"f01",{kind:"test",passed,assisted});
  if(passed){
   phase="done";output(entry.stdout,"passed");feedback("Ton code affiche exactement le bon message."+(!saved?" Le résultat n’a pas pu être enregistré sur cet appareil.":assisted?" Réussi avec l’indice.":" Bien joué !"));
  }else{
   phase="try";output(entry.stdout||"(Aucune sortie)","error");feedback("Ton code tourne. Compare le résultat avec « "+expected+" » : les lettres et les espaces comptent.");
  }
 }catch{
  output("Le compilateur n’est pas disponible pour le moment.","error");feedback("Aucun résultat n’a été enregistré. Réessaie dans un instant.");
 }finally{current=null;paint();}
}
$("code").addEventListener("input",()=>{
 revision++;output("Relance pour voir la sortie de cette version.");
 $("challenge").hidden=true;
 if(phase==="done"){phase="try";feedback("Tu as modifié le code. Vérifie à nouveau.");paint();}
});
$("help").addEventListener("toggle",()=>{if($("help").open)assisted=true;});
$("try").addEventListener("click",startChallenge);
$("run").addEventListener("click",run);$("test").addEventListener("click",run);
$("stop").addEventListener("click",()=>current?.abort());
paint();
