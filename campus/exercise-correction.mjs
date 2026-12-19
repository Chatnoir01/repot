export function cCorrection(lesson){
 if(typeof lesson?.solution!=="string"||!lesson.solution.trim())return null;
 return {
  source:lesson.solution,
  explanation:lesson.recap||lesson.theory,
  keyIdea:lesson.tip||lesson.hint,
  context:lesson.referencePrefix?"Ce corrigé montre seulement la fonction à compléter. Le projet utilise toujours tes trois composants validés.":""
 };
}

export function mountCorrection(parent,correction,onReveal){
 if(!correction)return null;
 const details=document.createElement("details");
 details.className="exercise-correction";
 const summary=document.createElement("summary");
 summary.textContent="Voir le corrigé";
 const pre=document.createElement("pre");
 pre.tabIndex=0;
 pre.setAttribute("aria-label","Code du corrigé");
 const code=document.createElement("code");
 code.textContent=correction.source;
 pre.append(code);
 details.append(summary,pre);
 for(const text of [correction.explanation,correction.keyIdea,correction.context]){
  if(!text)continue;
  const paragraph=document.createElement("p");
  paragraph.textContent=text;
  details.append(paragraph);
 }
 details.addEventListener("toggle",()=>{
  if(details.open&&details.isConnected)onReveal();
 });
 parent.append(details);
 return details;
}
