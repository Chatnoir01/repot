// Finite deterministic question spaces. No eval, source execution, or external generation.
import {arithmeticModel} from "../labs/c-basics-demo.mjs";
import {sumModel} from "../labs/multilingual-demo.mjs";
const ids=["f05","f06","f07","f08","f09","f14","f15","c-functions","js-first","python-total","js-cart","sql-total"];
export const generatedActivities=Object.freeze(ids);
const count=256;
export function generatedCount(id){return ids.includes(id)?count:0;}
export function generatedPractice(id,seed){
 if(!generatedCount(id)||!Number.isInteger(seed)||seed<0||seed>=count)return null;
 const x=Math.floor(seed/16),y=seed%16,a=x+1,b=y+1;
 let code,question,answer,explanation,distractors=[];
 if(["f05","f06","f07","f08","f09"].includes(id)){
  const op={f05:"+",f06:"*",f07:"/",f08:"+=",f09:"%"}[id],m=arithmeticModel(a,b,op);answer=m.result;
  code=id==="f08"?"int score = "+a+";\nscore += "+b+";":"int a = "+a+", b = "+b+";\nint resultat = a "+op+" b;";
  question=id==="f08"?"Quelle est la nouvelle valeur de score ?":"Quelle valeur contient resultat ?";
  explanation=a+" "+(op==="+="?" + ":op)+" "+b+" donne "+answer+(op==="/"?" après troncature vers zéro.":op==="%"?". Le quotient est "+m.quotient+".":".");
  distractors=[a+b,a*b,a-b,Math.trunc(a/b),a%b,a,b];
 }else if(id==="f14"){
  const start=x,bound=x+y, inclusive=seed%2===0;
  answer=y+(inclusive?1:0);code="int i;\nfor (i = "+start+"; i "+(inclusive?"<=":"<")+" "+bound+"; i++) {\n  printf(\"%d \", i);\n}";
  question="Combien de passages dans la boucle ?";explanation="La boucle part de "+start+" et "+(inclusive?"inclut ":"exclut ")+bound+" : "+answer+" passage(s).";distractors=[answer-1,answer+1,bound,start];
 }else if(id==="f15"){
  const start=a,step=b;answer=Math.ceil(start/step);
  code="int n = "+start+";\nwhile (n > 0) {\n  n -= "+step+";\n}";question="Combien de passages dans la boucle ?";explanation="On retire "+step+" à chaque passage, jusqu’à obtenir n <= 0 : "+answer+" passage(s).";distractors=[Math.floor(start/step),answer+1,start,step];
 }else if(id==="c-functions"||id==="js-first"){
  const n=x-8,k=b;answer=n*k;code=(id==="c-functions"?"int calculer(int n) {":"function calculer(n) {")+" return n * "+k+"; }\n/* appel : calculer("+n+") */";
  question="Que renvoie calculer("+n+") ?";explanation=n+" × "+k+" = "+answer+".";distractors=[n+k,n,k,-answer];
 }else if(id==="python-total"){
  answer=a*b;code="def total(prix, quantite):\n    return prix * quantite\nprint(total("+a+", "+b+"))";
  question="Quel montant est affiché ?";explanation=a+" × "+b+" = "+answer+".";distractors=[a+b,a,b];
 }else{
  const values=[x-8,y-8,3];answer=sumModel(values).result;
  code=id==="js-cart"?"let total = 0;\nfor (const prix of ["+values.join(", ")+"]) total += prix;":"-- valeurs de la colonne quantite : "+values.join(", ")+"\nSELECT SUM(quantite) FROM stock;";
  question=id==="js-cart"?"Quelle valeur contient total ?":"Quelle valeur renvoie SUM ?";
  explanation=values.join(" + ")+" = "+answer+".";distractors=[values.length,values[0],values[1],values[2],Math.max(...values)];
 }
 const wrong=[...new Set([...distractors,answer+1,answer+2,answer+3])].filter(v=>v!==answer&&!(["f14","f15"].includes(id)&&v<0)).slice(0,2);
 const options=wrong.map(String),correct=seed%3;options.splice(correct,0,String(answer));
 return Object.freeze({id:id+":generated:"+seed+":v1",activityId:id,code,question,options:Object.freeze(options),correct,explanation,generated:true});
}
export function generatedById(id){
 if(typeof id!=="string")return null;const m=id.match(/^([a-z0-9-]+):generated:(0|[1-9]\d{0,2}):v1$/);return m?generatedPractice(m[1],Number(m[2])):null;
}
export function nextGenerated(id,seen=[],records={}){
 const total=generatedCount(id);if(!total)return null;
 const used=new Set(seen),priority=q=>!records[q.id]?0:records[q.id].correct?2:1;
 let best=null;for(let i=0;i<total;i++){const q=generatedPractice(id,i);if(used.has(q.id))continue;if(!best||priority(q)<priority(best)||priority(q)===priority(best)&&(records[q.id]?.at||0)<(records[best.id]?.at||0))best=q;}
 return best||generatedPractice(id,0);
}
