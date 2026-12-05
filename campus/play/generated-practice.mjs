// Finite deterministic question spaces. No eval, source execution, or external generation.
import {arithmeticModel} from "../labs/c-basics-demo.mjs";
import {sumModel} from "../labs/multilingual-demo.mjs";
import {pointerModel} from "../labs/memory-demo.mjs";
import {scanModel} from "../labs/c-project-demo.mjs";
const ids=["f05","f06","f07","f08","f09","f14","f15","c-functions","js-first","python-total","js-cart","sql-total","f10","f11","f12","f13","f18","f25","f26","f27","f31","f32","f33","c-arrays"];
export const generatedActivities=Object.freeze(ids);
const count=256;
export function generatedCount(id){return ids.includes(id)?count:0;}
export function generatedPractice(id,seed){
 if(!generatedCount(id)||!Number.isInteger(seed)||seed<0||seed>=count)return null;
 const x=Math.floor(seed/16),y=seed%16,a=x+1,b=y+1;
 let code,question,answer,explanation,distractors=[],difficulty="standard";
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
 }else if(["f10","f11","f12","f13","f18"].includes(id)){
  const left=x-8,right=y-8,stock=seed%3===0?0:1;
  let expression;
  if(id==="f10"||id==="f11"){expression=id==="f10"?"a >= b":"a > b";answer=Number(id==="f10"?left>=right:left>right);}
  else if(id==="f12"||id==="f18"){expression="a >= b && stock > 0";answer=Number(left>=right&&stock>0);}
  else{expression="a != 0 || b != 0";answer=Number(left!==0||right!==0);}
  difficulty=(id==="f13"?left===0||right===0:left===right||(["f12","f18"].includes(id)&&stock===0))?"cas-limite":"standard";
  code="int a = "+left+", b = "+right+(["f12","f18"].includes(id)?", stock = "+stock:"")+";\n"+(id==="f10"?"int resultat = 0;\nif ("+expression+") resultat = 1;":"int resultat;\nif ("+expression+") resultat = 1;\nelse resultat = 0;");
  question="Quelle valeur contient resultat ?";explanation="La condition "+expression+" est "+(answer?"vraie":"fausse")+" pour ces valeurs : resultat = "+answer+".";distractors=[1-answer,2];
 }else if(["f25","f26","f27","c-arrays"].includes(id)){
  const values=id==="f25"?[a,b,3]:[x-8,y-8,-3],mode=id==="f26"?"max":id==="f27"?"count":"sum",threshold=0,m=scanModel(values,mode,threshold);answer=m.result;
  difficulty=values.includes(0)||(mode==="max"&&values.every(v=>v<0))||(mode==="count"&&values.filter(v=>v<0).length===values.length)?"cas-limite":"standard";
  const name=mode==="max"?"meilleur":mode==="count"?"compte":"total";
  code="int v[3] = {"+values.join(", ")+"};\nint i, "+name+" = "+(mode==="max"?"v[0]":"0")+";\nfor (i = "+(mode==="max"?1:0)+"; i < 3; i++) {\n  "+(mode==="max"?"if (v[i] > meilleur) meilleur = v[i];":mode==="count"?"if (v[i] < 0) compte++;":"total += v[i];")+"\n}";
  question="Quelle valeur contient "+name+" après la boucle ?";explanation=m.frames.map(f=>f.value+" : "+f.before+" → "+f.after).join(" ; ")+". Résultat : "+answer+".";distractors=[values[0],values[1],values[2],values.length,0];
 }else if(["f31","f32","f33"].includes(id)){
  const left=x-8,right=y-8,target=seed%2===0?"a":"b",alias=seed%3===0,delta=2;
  const mode=id==="f31"?"read":id==="f32"?"add":"swap",m=pointerModel({a:left,b:right,target,alias,delta,mode});
  difficulty=(mode==="swap"&&alias)||left===right||left===0||right===0?"cas-limite":"standard";
  code="int a = "+left+", b = "+right+";\n"+(mode==="swap"?"int *p = &a, *q = &"+(alias?"a":"b")+";\nint tmp = *p;\n*p = *q;\n*q = tmp;":"int *p = &"+target+";\n"+(mode==="add"?"*p += 2;\n":"")+"int resultat = *p;");
  answer=mode==="swap"?m.after.a:m.returned;question=mode==="swap"?"Quelle est la valeur finale de a ?":"Quelle valeur contient resultat ?";
  explanation=mode==="swap"?(alias?"p et q visent la même variable ; a ne change pas.":"Les valeurs de a et b sont échangées.")+" a = "+answer+".":"p vise "+target+" ; le déréférencement donne "+answer+(mode==="add"?" après l’ajout de 2.":".");
  distractors=[left,right,left+delta,right+delta,0];
 }else{
  const values=[x-8,y-8,3];answer=sumModel(values).result;
  code=id==="js-cart"?"let total = 0;\nfor (const prix of ["+values.join(", ")+"]) total += prix;":"-- valeurs de la colonne quantite : "+values.join(", ")+"\nSELECT SUM(quantite) FROM stock;";
  question=id==="js-cart"?"Quelle valeur contient total ?":"Quelle valeur renvoie SUM ?";
  explanation=values.join(" + ")+" = "+answer+".";distractors=[values.length,values[0],values[1],values[2],Math.max(...values)];
 }
 const wrong=[...new Set([...distractors,answer+1,answer+2,answer+3])].filter(v=>v!==answer&&!(["f14","f15"].includes(id)&&v<0)).slice(0,2);
 const options=wrong.map(String),correct=seed%3;options.splice(correct,0,String(answer));
 return Object.freeze({id:id+":generated:"+seed+":v1",activityId:id,code,question,options:Object.freeze(options),correct,explanation,generated:true,difficulty});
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
