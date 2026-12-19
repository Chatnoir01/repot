export const chapterHref="python/boucles.html";
export const chapterStorageKey="campus.python.boucles.v1";
export const reviewDelay=2*24*60*60*1000;
export const stages=["Comprendre","Manipuler","S’exercer","Construire","Réutiliser"];

export const explanations=[
 {title:"Nox · Lis une ligne à la fois",text:"Dans une liste, chaque élément peut représenter une ligne de commande. Pour chaque ligne, Python calcule prix × quantité. Le total, initialisé avant for, garde ce qui a déjà été ajouté.",code:"total = 0\nfor prix, quantite in lignes:\n    total += prix * quantite"},
 {title:"Nox · Imagine un ticket de caisse",text:"La caisse affiche 0 avant le premier article. Elle ajoute 6 € pour deux articles à 3 €, puis 4 € pour le suivant. Elle affiche 10 € à la fin. Si elle repartait de zéro à chaque ligne, il ne resterait que 4 €.",code:"0 → 0 + 6 = 6 → 6 + 4 = 10"},
 {title:"Nox · Lis les retraits",text:"La ligne indentée appartient à for et se répète. Une fois revenu à gauche, tu es sorti de la boucle. Dans une fonction, return doit revenir au même retrait que for pour rendre le total final.",code:"def calcul(lignes):\n    total = 0\n    for prix, quantite in lignes:\n        total += prix * quantite\n    return total"}
];

export const baskets=[
 {label:"Deux lignes",rows:[[300,2],[400,1]]},
 {label:"Une ligne à quantité nulle",rows:[[250,0],[150,3]]},
 {label:"Commande vide",rows:[]}
];

export function traceOrder(rows){
 let total=0;
 return rows.map(([price,quantity])=>({price,quantity,before:total,after:total+=price*quantity}));
}

const questions=[
 {rows:[[250,2],[175,1]],options:[675,175,425],correct:0},
 {rows:[[400,1],[125,3]],options:[375,775,525],correct:1},
 {rows:[[350,0],[200,2]],options:[0,550,400],correct:2},
 {rows:[[110,4],[205,2]],options:[410,850,645],correct:1}
];
export function questionFor(mistakes){
 return questions[mistakes%questions.length];
}

export const exercises={
 project:{
  title:"Construis ton calculateur de commande",
  mission:"Écris total_commande(lignes). Chaque ligne contient un prix en centimes et une quantité. Renvoie le total en centimes. Une commande vide vaut 0.",
  example:"total_commande([(300, 2), (400, 1)]) → 1000",
  starter:"def total_commande(lignes):\n    total = 0\n    for prix, quantite in lignes:\n        # Ajoute le montant de cette ligne au total.\n        pass\n    return total\n",
  solution:"def total_commande(lignes):\n    total = 0\n    for prix, quantite in lignes:\n        total += prix * quantite\n    return total\n",
  functionName:"total_commande",
  cases:[
   {label:"Deux lignes",args:[[[300,2],[400,1]]],expected:1000,help:"Vérifie prix × quantité pour chaque ligne, puis l’addition au total."},
   {label:"Quantité nulle",args:[[[900,0],[125,3]]],expected:375,help:"Une quantité nulle ajoute 0. La boucle doit quand même visiter la ligne suivante."},
   {label:"Commande vide",args:[[]],expected:0,help:"Un panier vide ne fait aucun tour. Place le total initial et le return en dehors de la boucle."},
   {label:"Trois lignes différentes",args:[[[125,4],[70,2],[235,1]]],expected:875,help:"Si tu obtiens seulement le premier ou le dernier montant, regarde le retrait de return et l’emplacement de total = 0."}
  ]
 },
 transfer:{
  title:"Défi · Faire l’inventaire",
  mission:"Écris unites_disponibles(articles). Chaque article contient (quantite, reservees). Ignore les lignes où toutes les unités sont réservées et renvoie le nombre total d’unités encore disponibles. Les quantités sont positives ou nulles. Aucune ligne ne réserve plus d’unités qu’elle n’en a.",
  example:"unites_disponibles([(8, 3), (2, 2), (4, 1)]) → 8",
  starter:"def unites_disponibles(articles):\n    pass\n",
  functionName:"unites_disponibles",
  cases:[
   {label:"Stock mixte",args:[[[8,3],[2,2],[4,1]]],expected:8,help:"Calcule la différence pour chaque ligne. Additionne les unités restantes, pas le nombre de lignes."},
   {label:"Stock vide",args:[[]],expected:0,help:"Une liste vide doit renvoyer le point de départ du total."},
   {label:"Tout est réservé",args:[[[5,5],[1,1]]],expected:0,help:"Une ligne dont tout est réservé ne contribue pas au total."},
   {label:"Plusieurs articles disponibles",args:[[[10,2],[6,1],[9,0]]],expected:22,help:"Garde le total des passages précédents et renvoie-le après le dernier."}
  ]
 },
 review:{
  title:"Révision · Les colis livrés",
  mission:"Écris colis_livres(tournees). Chaque tournée contient un nombre de colis et son état. Additionne les colis des tournées dont l’état est exactement « livree ». Les tournées « annulee » et « en_cours » ne comptent pas. Renvoie un entier, y compris si la liste est vide.",
  example:'colis_livres([(4, "livree"), (7, "en_cours"), (2, "livree")]) → 6',
  starter:"def colis_livres(tournees):\n    pass\n",
  functionName:"colis_livres",
  cases:[
   {label:"Tournées mixtes",args:[[[4,"livree"],[7,"en_cours"],[2,"livree"],[8,"annulee"]]],expected:6,help:"Vérifie l’état avant d’ajouter les colis. Seul l’état « livree » autorise l’ajout."},
   {label:"Aucune tournée",args:[[]],expected:0,help:"La boucle ne tourne jamais. Le total doit déjà valoir 0 avant la boucle."},
   {label:"Aucune livraison validée",args:[[[12,"annulee"],[5,"en_cours"]]],expected:0,help:"Évite d’ajouter les colis dans une branche qui accepte tout état sauf « annulee »."},
   {label:"Trois livraisons",args:[[[9,"livree"],[0,"livree"],[16,"livree"]]],expected:25,help:"Additionne le nombre de colis, pas le nombre de tournées. Une tournée livrée avec 0 colis ajoute 0."}
  ]
 }
};

const marker="__campus_python_boucles__=";
export function testProgram(exercise,source){
 const calls=exercise.cases.map(({args})=>args);
 return source+"\n\nimport json as _campus_json\n_campus_results = []\nfor _campus_args in "+JSON.stringify(calls)+
  ":\n    _campus_value = "+exercise.functionName+"(*_campus_args)\n    _campus_results.append(_campus_value if type(_campus_value) is int else repr(_campus_value)[:120])\nprint("+JSON.stringify(marker)+" + _campus_json.dumps(_campus_results))\n";
}

export function codeResult(exercise,result){
 if(!result.ok||result.truncated)return null;
 const lines=String(result.output).trimEnd().split("\n").filter(line=>line.startsWith(marker));
 if(lines.length!==1)return null;
 try{
  const actual=JSON.parse(lines[0].slice(marker.length));
  if(!Array.isArray(actual)||actual.length!==exercise.cases.length)return null;
  return exercise.cases.map((test,index)=>({...test,actual:actual[index],ok:actual[index]===test.expected}));
 }catch{return null;}
}

export function newProgress(){
 return {stage:0,method:0,mistakes:0,projectAssisted:false,transferAttempts:0,completed:false,completedAt:null,reviewAttempts:0,reviewFirstScore:null,reviewPassedAt:null,drafts:{}};
}
export function reviewState(progress,now=Date.now()){
 if(!progress.completed||progress.completedAt===null)return {status:"unplanned",dueAt:null};
 const dueAt=progress.completedAt+reviewDelay;
 if(progress.reviewPassedAt!==null)return {status:"passed",dueAt};
 return {status:now>=dueAt?"due":"waiting",dueAt};
}

export function recordReviewResult(progress,checks,now=Date.now()){
 if(reviewState(progress,now).status!=="due"||checks.length!==exercises.review.cases.length)return;
 const score=checks.filter(check=>check.ok).length;
 if(progress.reviewAttempts===0)progress.reviewFirstScore=score;
 progress.reviewAttempts++;
 if(score===checks.length)progress.reviewPassedAt=now;
}

export function readProgress(storage,key){
 try{
  const saved=JSON.parse(storage?.getItem(key));
  const progress=newProgress();
  if(!saved||!Number.isInteger(saved.stage)||saved.stage<0||saved.stage>4)return progress;
  for(const field of ["stage","method","mistakes","transferAttempts"]){
   if(Number.isSafeInteger(saved[field])&&saved[field]>=0)progress[field]=saved[field];
  }
  progress.method%=explanations.length;
  progress.projectAssisted=saved.projectAssisted===true;
  progress.completed=saved.stage===4&&saved.completed===true&&progress.transferAttempts>0;
  if(progress.completed&&Number.isSafeInteger(saved.completedAt)&&saved.completedAt>0&&saved.completedAt<=Number.MAX_SAFE_INTEGER-reviewDelay){
   progress.completedAt=saved.completedAt;
   if(Number.isSafeInteger(saved.reviewAttempts)&&saved.reviewAttempts>0&&Number.isInteger(saved.reviewFirstScore)&&saved.reviewFirstScore>=0&&saved.reviewFirstScore<=exercises.review.cases.length){
    progress.reviewAttempts=saved.reviewAttempts;
    progress.reviewFirstScore=saved.reviewFirstScore;
    if(Number.isSafeInteger(saved.reviewPassedAt)&&saved.reviewPassedAt>=saved.completedAt+reviewDelay)progress.reviewPassedAt=saved.reviewPassedAt;
   }
  }
  for(const id of Object.keys(exercises)){
   if(typeof saved.drafts?.[id]==="string")progress.drafts[id]=saved.drafts[id].slice(0,12000);
  }
  return progress;
 }catch{return newProgress();}
}

export function downloadableCalculator(source){
 return source+"\n\n"+[
  'if __name__ == "__main__":',
  '    import argparse',
  '    parser = argparse.ArgumentParser(description="Calcule le total de ta commande.")',
  '    parser.add_argument("lignes", nargs="*", metavar="CENTIMES:QUANTITE",',
  '                        help="Une entrée par ligne de commande. Exemple : 300:2 400:1.")',
  '    arguments = parser.parse_args()',
  '    try:',
  '        lignes = [tuple(map(int, ligne.split(":"))) for ligne in arguments.lignes]',
  '        if any(len(ligne) != 2 or min(ligne) < 0 for ligne in lignes):',
  '            raise ValueError',
  '    except ValueError:',
  '        parser.error("Indique des centimes et une quantité positifs ou nuls, séparés par un deux-points.")',
  '    print(f"Total : {total_commande(lignes)} centimes")',
  ''
 ].join("\n");
}