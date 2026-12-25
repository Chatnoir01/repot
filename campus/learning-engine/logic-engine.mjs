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
 return "Premier écart, ligne "+result.line+" : attendu "+show(result.expected)+", obtenu "+show(result.actual)+". "+nextBehaviorCheck(result).action+" La cause exacte reste à confirmer.";
}

// Classification of what was observed, never an inferred source-level diagnosis.
export function nextBehaviorCheck(diff){
 const result=(kind,action)=>({kind,action,cause:null});
 if(!diff||diff.status!=="mismatch")return result("none","Aucun écart exploitable.");
 if(diff.kind==="missing-output")return result("missing-output","Vérifie si l’instruction d’affichage de cette ligne est atteinte, puis compte les lignes produites.");
 if(diff.kind==="extra-output")return result("extra-output","Repère les affichages supplémentaires ou les répétitions à partir de cette ligne.");
 if(typeof diff.expected==="string"&&typeof diff.actual==="string"){
  if(diff.expected.replace(/\s/g,"")===diff.actual.replace(/\s/g,""))return result("whitespace","Compare les espaces, tabulations et retours à la ligne, caractère par caractère.");
  if(/^[+-]?\d+(?:\.\d+)?$/.test(diff.expected)&&/^[+-]?\d+(?:\.\d+)?$/.test(diff.actual))return result("numeric-value","Rejoue uniquement ce cas avec ses entrées et note les valeurs intermédiaires avant l’affichage.");
 }
 return result("different-output","Compare la valeur attendue à celle observée, puis isole l’instruction qui la produit.");
}
// La sorte d'écart entre deux sorties, à garder dans le journal commun. Rien si elles sont égales ou inconnues.
export function observedKind(expected,actual){
 if(expected==null||actual==null)return undefined;
 const diff=compareBehavior(String(expected),String(actual));return diff.status==="mismatch"?nextBehaviorCheck(diff).kind:undefined;
}
export function compareRows(expected,actual){
 const mismatch=(kind,extra={})=>({status:"mismatch",kind,cause:null,...extra});
 if(!Array.isArray(expected))return {status:"inconclusive",cause:null};
 if(!Array.isArray(actual))return mismatch("result-table");
 for(let i=0;i<Math.max(expected.length,actual.length);i++){
  const e=expected[i],a=actual[i];
  if(i>=expected.length)return mismatch("extra-row",{row:i+1,expected:undefined,actual:a});
  if(i>=actual.length)return mismatch("missing-row",{row:i+1,expected:e,actual:undefined});
  if(!Array.isArray(e))return {status:"inconclusive",cause:null};
  if(!Array.isArray(a))return mismatch("row-shape",{row:i+1,expected:e,actual:a});
  for(let j=0;j<Math.max(e.length,a.length);j++){
   const position={row:i+1,column:j+1,expected:e[j],actual:a[j]};
   if(j>=e.length)return mismatch("extra-column",position);
   if(j>=a.length)return mismatch("missing-column",position);
   if(!Object.is(e[j],a[j]))return mismatch(typeof e[j]!==typeof a[j]||((e[j]===null)!==(a[j]===null))?"cell-type":"cell-value",position);
  }
 }
 return {status:"match",cause:null};
}
export function explainRows(diff){
 if(diff?.status!=="mismatch")return null;
 const show=v=>v===undefined?"aucune valeur":JSON.stringify(v)?.slice(0,200)||"aucune valeur";
 const end=" La cause reste à confirmer.";
 if(diff.kind==="result-table")return "Une seule table de résultats est attendue. Vérifie le nombre de requêtes qui renvoient des résultats."+end;
 const location=diff.column?"Ligne "+diff.row+", colonne "+diff.column:"Ligne de résultat "+diff.row;
 const actions={"missing-row":"Compare le filtre et le nombre de lignes retournées.","extra-row":"Vérifie quelles lignes supplémentaires satisfont la requête.","row-shape":"Vérifie la structure de la ligne.","missing-column":"Vérifie les expressions de SELECT : une colonne manque.","extra-column":"Vérifie les expressions de SELECT : une colonne est en trop.","cell-type":"Compare le type SQL, notamment nombre, texte et NULL.","cell-value":"Isole cette cellule et vérifie le calcul ou le filtre qui la produit."};
 return location+" : attendu "+show(diff.expected)+", obtenu "+show(diff.actual)+". "+(actions[diff.kind]||"Compare les résultats.")+end;
}
