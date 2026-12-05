// Original parameterized Python tasks. The existing sandbox executes the learner code.
export const challengeFamilies=Object.freeze([{id:"invoice",title:"Facture et frais fixes"},{id:"filter",title:"Filtrer un tableau"},{id:"discount",title:"Remise à partir d’un seuil"}].map(Object.freeze));
export const CHALLENGE_SEEDS=64;
const pythonValue=v=>Array.isArray(v)?"["+v.map(pythonValue).join(", ")+"]":String(v);
export function createChallenge(family,seed){
 if(!challengeFamilies.some(f=>f.id===family)||!Number.isInteger(seed)||seed<0||seed>=CHALLENGE_SEEDS)return null;
 const x=Math.floor(seed/8),y=seed%8;
 let name,mission,starter,cases,expected,hints,concept;
 if(family==="invoice"){
  const fee=x+1,price=y+2;name="facture";concept="function-call";
  mission="Écris facture(prix, quantite) : renvoie prix × quantite + "+fee+". Les frais fixes s’appliquent même à une quantité nulle. Retourne un entier, sans print.";
  starter="def facture(prix, quantite):\n    return prix + quantite\n";
  cases=[[price,3],[0,2],[price,0],[price+1,1],[price+2,4]];
  expected=cases.map(([p,q])=>p*q+fee);
  hints=["Calcule le produit des paramètres, puis ajoute les frais fixes.","Vérifie notamment une quantité nulle : seuls les frais restent."];
 }else if(family==="filter"){
  const limit=x+2;name="filtrer";concept="array-traversal";
  mission="Écris filtrer(valeurs) : renvoie une liste des entiers strictement inférieurs à "+limit+", dans leur ordre d’origine et avec les doublons. Ne modifie pas la liste reçue.";
  starter="def filtrer(valeurs):\n    return valeurs[:]\n";
  cases=[[[limit-1,limit,limit+1,y]], [[]], [[limit]], [[limit-2,limit-2,limit+2]], [[-y-1,limit+1,0]]];
  expected=cases.map(([v])=>v.filter(n=>n<limit));
  hints=["Parcours la liste et ajoute à une nouvelle liste uniquement les valeurs < "+limit+".","Le seuil exact est exclu. Une liste vide doit rester vide."];
 }else{
  const limit=10+x,discount=y+1;name="montant";concept="condition";
  mission="Écris montant(prix) : si prix est supérieur ou égal à "+limit+", soustrais "+discount+" ; sinon retourne prix. Les entrées sont des entiers non négatifs.";
  starter="def montant(prix):\n    return prix\n";
  cases=[[0],[limit-1],[limit],[limit+1],[limit+discount+3]];
  expected=cases.map(([p])=>p>=limit?p-discount:p);
  hints=["Utilise une condition inclusive >= pour le seuil.","Teste séparément juste avant le seuil, au seuil et juste après."];
 }
 // A visible, reproducible test suite; not a tamper-proof certification mechanism.
 const suffix="\nfor _campus_args in "+pythonValue(cases)+":\n    _campus_before = repr(_campus_args)\n    _campus_value = "+name+"(*_campus_args)\n    print(repr(_campus_value) if repr(_campus_args) == _campus_before else 'ENTREE_MODIFIEE')\n";
 return {id:"challenge-python-"+family+"-"+seed,language:"python",generated:true,family,seed,title:challengeFamilies.find(f=>f.id===family).title+" · défi "+(seed+1),concept:"Défi paramétré · "+concept,mission,starter,hints,cases,check:{kind:"python-output",suffix,expected:expected.map(pythonValue).join("\n")+"\n"},learning:{concept,explanations:{evidence:"Compare le premier résultat différent et les arguments du cas correspondant.",trace:hints[0],boundary:hints[1],application:"Réécris la règle sous forme d’une fonction réutilisable."}}};
}
