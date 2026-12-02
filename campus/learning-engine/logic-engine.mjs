// Behavioral evidence only: no inferred source-level cause.
export function compareBehavior(expected,actual,{strict=false}={}){
 if(typeof expected!=="string"||typeof actual!=="string")throw new TypeError("Expected text");
 const normalize=s=>strict?s:s.replace(/\r\n?/g,"\n").trim();
 const a=normalize(actual),e=normalize(expected);
 if(a===e)return {status:"match",cause:null};
 const x=e===""?[]:e.split("\n"),y=a===""?[]:a.split("\n");
 let i=0;while(i<x.length&&i<y.length&&x[i]===y[i])i++;
 return {status:"mismatch",cause:null,line:i+1,expected:x[i]??null,actual:y[i]??null,kind:i===x.length?"extra-output":i===y.length?"missing-output":"different-output"};
}
export function explainBehavior(result){
 if(result.status==="match")return "La sortie correspond à ce test, sans prouver tous les comportements.";
 const show=v=>v===null?"aucune ligne":JSON.stringify(v.slice(0,160));
 return "Premier écart, ligne "+result.line+" : attendu "+show(result.expected)+", obtenu "+show(result.actual)+". Vérifie les conditions et les valeurs qui produisent cette sortie. La cause exacte reste à confirmer.";
}
