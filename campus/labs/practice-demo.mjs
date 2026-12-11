// Interactive reference labs for practice activities added by Campus V11.
import {
 STOCK,RESISTOR_COLORS,twoFerModel,diffSquaresModel,rainDropsModel,dartsModel,reverseModel,
 hammingModel,pangramModel,highScoresModel,resistorColorModel,resistorColorDuoModel,collatzModel,
 bobModel,triangleModel,isogramModel,rnaModel,acronymModel,bracketsModel,sumOfMultiplesModel,
 armstrongModel,perfectModel,anagramModel,sqlLikeModel,sqlInModel,sqlOutOfStockModel,
 sqlBetweenModel,sqlCaseModel,sqlTopModel,sqlMaxModel,sqlMinModel,sqlRangeModel,sqlAverageModel,
 sqlCountLowModel,leapModel
} from "./practice-models.mjs";

const el=(tag,value)=>{const node=document.createElement(tag);if(value!==undefined)node.textContent=value;return node;};
const number=(key,label,min,max,value,wide=false)=>({key,type:"number",label,min,max,value,wide});
const choice=(key,label,options,value)=>({key,type:"select",label,options,value});
const text=(key,label,value)=>({key,type:"text",label,value});
const check=(key,label,value)=>({key,type:"check",label,value});
const rowSteps=(rows,columns=["nom","quantite"])=>rows.length?rows.map(row=>columns.map(column=>row[column]).join(" · ")):["(aucune ligne)"];
const colorOptions=RESISTOR_COLORS.map(([name,value])=>[name,name+" ("+value+")"]);

const LABS={
 "sql-like":{
  title:"filtrer avec LIKE",
  controls:[choice("pattern","Motif",[["%a%","%a% · contient a"],["C%","C% · commence par C"],["%is","%is · finit par is"],["_ouris","_ouris · un caractère puis ouris"]],"%a%")],
  draw:state=>{const rows=sqlLikeModel(state.pattern);return {code:"SELECT nom, quantite\nFROM stock\nWHERE nom LIKE '"+state.pattern+"';",steps:rowSteps(rows),result:rows.length+" ligne(s)"};}
 },
 "sql-in":{
  title:"filtrer avec IN",
  controls:[check("peripherique","Catégorie périphérique",true),check("affichage","Catégorie affichage",true)],
  draw:state=>{
   const categories=[];if(state.peripherique)categories.push("périphérique");if(state.affichage)categories.push("affichage");
   const rows=sqlInModel(categories),list=categories.map(category=>"'"+category+"'").join(", ")||"''";
   return {code:"SELECT nom, quantite\nFROM stock\nWHERE categorie IN ("+list+");",steps:rowSteps(rows),result:rows.length+" ligne(s)"};
  }
 },
 "sql-out-of-stock":{
  title:"repérer les ruptures de stock",
  controls:[number("max","Quantité maximale",0,3,0)],
  draw:state=>{const rows=sqlOutOfStockModel(state.max);return {code:"SELECT nom, quantite\nFROM stock\nWHERE quantite <= "+state.max+";",steps:rowSteps(rows),result:rows.length+" ligne(s)"};}
 },
 "sql-between":{
  title:"filtrer avec BETWEEN",
  controls:[number("min","Minimum",0,12,0),number("max","Maximum",0,12,5)],
  draw:state=>{
   const rows=sqlBetweenModel(state.min,state.max);
   return {code:"SELECT nom, quantite\nFROM stock\nWHERE quantite BETWEEN "+state.min+" AND "+state.max+";",steps:rowSteps(rows),result:rows.length+" ligne(s)"+(state.min>state.max?" · intervalle inversé":"")};
  }
 },
 "sql-case":{
  title:"classer avec CASE",
  controls:[number("threshold","Seuil de stock faible",1,12,5)],
  draw:state=>{
   const rows=sqlCaseModel(state.threshold);
   return {code:"SELECT nom, quantite,\n       CASE\n         WHEN quantite = 0 THEN 'rupture'\n         WHEN quantite < "+state.threshold+" THEN 'faible'\n         ELSE 'confortable'\n       END AS etat\nFROM stock;",steps:rowSteps(rows,["nom","quantite","etat"]),result:rows.length+" ligne(s)"};
  }
 },
 "sql-top":{
  title:"trier et limiter",
  controls:[number("limit","Nombre de lignes",1,3,2)],
  draw:state=>{const rows=sqlTopModel(state.limit);return {code:"SELECT nom, quantite\nFROM stock\nORDER BY quantite DESC\nLIMIT "+state.limit+";",steps:rowSteps(rows),result:rows.length+" ligne(s)"};}
 },
 "sql-max":{
  title:"calculer le maximum",
  controls:[],
  draw:()=>({code:"SELECT MAX(quantite) AS maximum\nFROM stock;",steps:rowSteps(STOCK),result:String(sqlMaxModel())})
 },
 "sql-min":{
  title:"calculer le minimum",
  controls:[],
  draw:()=>({code:"SELECT MIN(quantite) AS minimum\nFROM stock;",steps:rowSteps(STOCK),result:String(sqlMinModel())})
 },
 "sql-range":{
  title:"mesurer l'amplitude",
  controls:[],
  draw:()=>({code:"SELECT MAX(quantite) - MIN(quantite) AS amplitude\nFROM stock;",steps:rowSteps(STOCK),result:String(sqlRangeModel())})
 },
 "sql-average":{
  title:"calculer une moyenne",
  controls:[],
  draw:()=>({code:"SELECT AVG(quantite) AS moyenne\nFROM stock;",steps:rowSteps(STOCK),result:sqlAverageModel().toFixed(1)})
 },
 "sql-count-low":{
  title:"compter sous un seuil",
  controls:[number("threshold","Seuil strict",0,13,8)],
  draw:state=>({code:"SELECT COUNT(*) AS produits\nFROM stock\nWHERE quantite < "+state.threshold+";",steps:rowSteps(STOCK),result:String(sqlCountLowModel(state.threshold))})
 },
 "js-two-fer":{
  title:"le paramètre par défaut",
  controls:[choice("name","Argument",[["default","Aucun argument"],["Alice","Alice"],["Bob","Bob"],["empty","Chaîne vide"]],"default")],
  draw:state=>{
   const name=state.name==="default"?"you":state.name==="empty"?"":state.name;
   return {code:"function twoFer(nom = \"you\") {\n  return \"One for \" + nom + \", one for me.\";\n}",steps:["Argument : "+(state.name==="default"?"aucun":JSON.stringify(name)),"Paramètre reçu : "+JSON.stringify(name)],result:twoFerModel(name)};
  }
 },
 "js-diff-squares":{
  title:"écart entre carrés",
  controls:[number("n","n",1,20,5)],
  draw:state=>{
   const model=diffSquaresModel(state.n);
   return {code:"let somme = 0, carres = 0;\nfor (let i = 1; i <= "+state.n+"; i++) {\n  somme += i;\n  carres += i * i;\n}\nconst difference = somme * somme - carres;",steps:["Somme des carrés : "+model.sumSquares,"Carré de la somme : "+(model.sum*model.sum)],result:String(model.difference)};
  }
 },
 "js-leap":{
  title:"reconnaître une année bissextile",
  controls:[choice("year","Année",["1800","1900","1996","2000","2024","2100","2400"].map(year=>[year,year]),"1900")],
  draw:state=>{
   const model=leapModel(Number(state.year));
   return {code:"function estBissextile(annee) {\n  return annee % 400 === 0 || (annee % 4 === 0 && annee % 100 !== 0);\n}",steps:["Année % 4 = "+model.r4,"Année % 100 = "+model.r100,"Année % 400 = "+model.r400],result:String(model.result)};
  }
 },
 "js-rain-drops":{
  title:"composer Pling, Plang, Plong",
  controls:[number("n","Nombre",1,105,15)],
  draw:state=>{
   const model=rainDropsModel(state.n);
   return {code:"let texte = '';\nif (n % 3 === 0) texte += 'Pling';\nif (n % 5 === 0) texte += 'Plang';\nif (n % 7 === 0) texte += 'Plong';\nreturn texte || String(n);",steps:model.parts.length?model.parts.map(part=>"Règle vraie : "+part):["Aucune règle vraie"],result:model.text};
  }
 },
 "js-darts":{
  title:"calculer un score aux fléchettes",
  controls:[number("x","Abscisse x",-10,10,0),number("y","Ordonnée y",-10,10,0)],
  draw:state=>{
   const model=dartsModel(state.x,state.y);
   return {code:"const distance = Math.hypot(x, y);\nif (distance <= 1) return 10;\nif (distance <= 5) return 5;\nif (distance <= 10) return 1;\nreturn 0;",steps:["Distance au centre : "+model.distance.toFixed(2)],result:String(model.score)};
  }
 },
 "js-reverse-string":{
  title:"inverser un texte",
  controls:[text("value","Texte","campus")],
  draw:state=>({code:"return [...texte].reverse().join('');",steps:["Texte saisi : "+JSON.stringify(state.value)],result:reverseModel(state.value)})
 },
 "js-hamming":{
  title:"compter les différences entre deux brins",
  controls:[text("first","Premier brin","GAGCCTACTAACGGGAT"),text("second","Second brin","CATCGTAATGACGGCCT")],
  draw:state=>{
   const model=hammingModel(state.first,state.second);
   return {code:"let distance = 0;\nfor (let i = 0; i < a.length; i++) {\n  if (a[i] !== b[i]) distance++;\n}",steps:["Longueur : "+model.length],result:String(model.distance)};
  }
 },
 "js-pangram":{
  title:"vérifier un pangramme",
  controls:[text("value","Texte","The quick brown fox jumps over the lazy dog")],
  draw:state=>{
   const model=pangramModel(state.value);
   return {code:"const lettres = new Set(texte.toLowerCase().match(/[a-z]/g));\nreturn lettres.size === 26;",steps:["Lettres distinctes : "+model.count+"/26"],result:String(model.pangram)};
  }
 },
 "js-high-scores":{
  title:"résumer une série de scores",
  controls:[text("value","Scores séparés par des virgules","30, 50, 20, 70")],
  draw:state=>{
   const model=highScoresModel(state.value);
   return {code:"const scores = saisie.split(',').map(Number);\nconst dernier = scores.at(-1);\nconst meilleur = Math.max(...scores);\nconst top3 = [...scores].sort((a, b) => b - a).slice(0, 3);",steps:["Dernier score : "+model.latest,"Meilleur score : "+model.best],result:"Top 3 : "+model.top3.join(", ")};
  }
 },
 "js-resistor-color":{
  title:"décoder une couleur de résistance",
  controls:[choice("color","Couleur",colorOptions,"rouge")],
  draw:state=>{
   const model=resistorColorModel(state.color);
   return {code:"const COULEURS = { noir: 0, marron: 1, rouge: 2, orange: 3, jaune: 4, vert: 5, bleu: 6, violet: 7, gris: 8, blanc: 9 };",steps:["Couleur : "+model.color],result:String(model.value)};
  }
 },
 "js-resistor-color-duo":{
  title:"décoder deux couleurs",
  controls:[choice("first","Première couleur",colorOptions,"marron"),choice("second","Seconde couleur",colorOptions,"rouge")],
  draw:state=>{
   const model=resistorColorDuoModel(state.first,state.second);
   return {code:"return valeur(premiere) * 10 + valeur(seconde);",steps:["Première : "+model.first,"Seconde : "+model.second],result:String(model.value)};
  }
 },
 "js-collatz":{
  title:"compter les étapes de Collatz",
  controls:[number("n","Nombre de départ",1,30,6)],
  draw:state=>{
   const model=collatzModel(state.n);
   return {code:"while (nombre !== 1) {\n  nombre = nombre % 2 === 0 ? nombre / 2 : 3 * nombre + 1;\n  etapes++;\n}",steps:["Suite : "+model.sequence.join(" → ")],result:String(model.steps)};
  }
 },
 "python-raindrops":{
  title:"composer Pling, Plang, Plong",
  controls:[number("n","Nombre",1,105,15)],
  draw:state=>{
   const model=rainDropsModel(state.n);
   return {code:"texte = ''\nif n % 3 == 0: texte += 'Pling'\nif n % 5 == 0: texte += 'Plang'\nif n % 7 == 0: texte += 'Plong'\nreturn texte or str(n)",steps:model.parts.length?model.parts.map(part=>"Règle vraie : "+part):["Aucune règle vraie"],result:model.text};
  }
 },
 "python-collatz":{
  title:"compter les étapes de Collatz",
  controls:[number("n","Nombre de départ",1,30,6)],
  draw:state=>{
   const model=collatzModel(state.n);
   return {code:"while nombre != 1:\n    nombre = nombre // 2 if nombre % 2 == 0 else 3 * nombre + 1\n    etapes += 1",steps:["Suite : "+model.sequence.join(" → ")],result:String(model.steps)};
  }
 },
 "python-bob":{
  title:"répondre selon la phrase",
  controls:[choice("phrase","Phrase",[["How are you?","How are you?"],["WATCH OUT!","WATCH OUT!"],["WHAT?","WHAT?"],["  ","Espaces seulement"],["Just a phrase.","Just a phrase."]],"How are you?")],
  draw:state=>{
   const model=bobModel(state.phrase);
   return {code:"if not phrase:\n    return 'Fine. Be that way!'\nif phrase.endswith('?') and phrase.isupper():\n    return \"Calm down, I know what I'm doing!\"",steps:["Type détecté : "+model.kind],result:model.response};
  }
 },
 "python-triangle":{
  title:"classer un triangle",
  controls:[number("a","Côté a",1,20,3),number("b","Côté b",1,20,4),number("c","Côté c",1,20,5)],
  draw:state=>{
   const model=triangleModel(state.a,state.b,state.c);
   return {code:"if a + b <= c or a + c <= b or b + c <= a:\n    return 'invalide'\nif a == b == c:\n    return 'équilatéral'",steps:["Côtés : "+[state.a,state.b,state.c].join(", ")],result:model.kind};
  }
 },
 "python-isogram":{
  title:"reconnaître un isogramme",
  controls:[text("value","Mot","lumberjacks")],
  draw:state=>{
   const model=isogramModel(state.value);
   return {code:"lettres = [c for c in mot.lower() if c.isalpha()]\nreturn len(lettres) == len(set(lettres))",steps:["Lettres analysées : "+state.value.replace(/[^a-zA-Z]/g,"").length],result:String(model.isogram)};
  }
 },
 "python-pangram":{
  title:"vérifier un pangramme",
  controls:[text("value","Texte","The quick brown fox jumps over the lazy dog")],
  draw:state=>{
   const model=pangramModel(state.value);
   return {code:"return set(c for c in texte.lower() if 'a' <= c <= 'z') == set(ascii_lowercase)",steps:["Lettres distinctes : "+model.count+"/26"],result:String(model.pangram)};
  }
 },
 "python-rna-transcription":{
  title:"transcrire l'ADN en ARN",
  controls:[text("value","Brin d'ADN","GATTACA")],
  draw:state=>{
   const model=rnaModel(state.value);
   return {code:"COMPLEMENT = {'G': 'C', 'C': 'G', 'T': 'A', 'A': 'U'}\nreturn ''.join(COMPLEMENT[base] for base in brin)",steps:["ADN : "+state.value.toUpperCase()],result:model.rna};
  }
 },
 "python-acronym":{
  title:"construire un acronyme",
  controls:[text("value","Phrase","Portable Network Graphics")],
  draw:state=>{
   const model=acronymModel(state.value);
   return {code:"mots = phrase.replace('-', ' ').split()\nreturn ''.join(mot[0] for mot in mots).upper()",steps:["Mots détectés : "+state.value.split(/[^A-Za-zÀ-ÿ]+/).filter(Boolean).join(", ")],result:model.acronym};
  }
 },
 "python-matching-brackets":{
  title:"vérifier les parenthèses",
  controls:[text("value","Texte entre crochets","{[()]}")],
  draw:state=>{
   const model=bracketsModel(state.value);
   return {code:"piles = []\nfor caractere in texte:\n    if caractere in '([{': piles.append(caractere)\n    elif caractere in ')]}': ...",steps:[model.reason],result:model.balanced?"équilibrées":"non équilibrées"};
  }
 },
 "python-hamming":{
  title:"compter les différences entre deux brins",
  controls:[text("first","Premier brin","GAGCCTACTAACGGGAT"),text("second","Second brin","CATCGTAATGACGGCCT")],
  draw:state=>{
   const model=hammingModel(state.first,state.second);
   return {code:"if len(a) != len(b):\n    raise ValueError('longueurs différentes')\nreturn sum(x != y for x, y in zip(a, b))",steps:["Longueur : "+model.length],result:String(model.distance)};
  }
 },
 "python-sum-of-multiples":{
  title:"additionner les multiples",
  controls:[number("limit","Limite exclue",1,50,20)],
  draw:state=>{
   const model=sumOfMultiplesModel(state.limit);
   return {code:"return sum(n for n in range(1, limite) if n % 3 == 0 or n % 5 == 0)",steps:["Multiples de 3 ou 5 strictement inférieurs à "+state.limit],result:String(model.sum)};
  }
 },
 "python-armstrong":{
  title:"reconnaître un nombre d'Armstrong",
  controls:[number("n","Nombre",0,999,153,true)],
  draw:state=>{
   const model=armstrongModel(state.n);
   return {code:"chiffres = [int(c) for c in str(nombre)]\nsomme = sum(c ** len(chiffres) for c in chiffres)\nreturn somme == nombre",steps:["Somme des puissances : "+model.sum,"Puissance : "+model.power],result:String(model.armstrong)};
  }
 },
 "python-perfect-numbers":{
  title:"classer un nombre par ses diviseurs",
  controls:[number("n","Nombre",1,100,28,true)],
  draw:state=>{
   const model=perfectModel(state.n);
   return {code:"diviseurs = [d for d in range(1, nombre) if nombre % d == 0]\nsomme = sum(diviseurs)",steps:["Somme des diviseurs propres : "+model.sum],result:model.kind};
  }
 },
 "python-difference-of-squares":{
  title:"écart entre carrés",
  controls:[number("n","n",1,20,5)],
  draw:state=>{
   const model=diffSquaresModel(state.n);
   return {code:"somme = sum(range(1, n + 1))\ncarrés = sum(i * i for i in range(1, n + 1))\nreturn somme * somme - carrés",steps:["Somme des carrés : "+model.sumSquares,"Carré de la somme : "+(model.sum*model.sum)],result:String(model.difference)};
  }
 },
 "python-anagram":{
  title:"détecter les anagrammes",
  controls:[choice("word","Mot de référence",["listen","master","react"].map(word=>[word,word]),"listen")],
  draw:state=>{
   const candidates=["enlist","inlets","stream","taster","crate","trace","banana"];
   const model=anagramModel(state.word,candidates);
   return {code:"return [mot for mot in candidats if sorted(mot.lower()) == sorted(reference.lower()) and mot.lower() != reference.lower()]",steps:["Candidats : "+candidates.join(", ")],result:model.matches.join(", ")||"(aucun)"};
  }
 }
};

export const practiceLabIds=Object.freeze(Object.keys(LABS));

function buildControl(container,spec,state,redraw){
 const wrap=el("label");
 if(spec.type==="check"){
  const input=el("input");input.type="checkbox";input.checked=!!spec.value;input.dataset.practiceParameter=spec.key;
  input.addEventListener("change",()=>{state[spec.key]=input.checked;redraw();});
  wrap.append(input,document.createTextNode(spec.label));container.append(wrap);return;
 }
 wrap.append(document.createTextNode(spec.label+" "));
 let input;
 if(spec.type==="number"){
  input=el("input");input.type=spec.wide?"number":"range";input.min=spec.min;input.max=spec.max;input.value=spec.value;
  input.dataset.practiceParameter=spec.key;
  if(spec.wide){
   input.addEventListener("input",()=>{state[spec.key]=Number(input.value);redraw();});
   wrap.append(input);
  }else{
   const output=el("output",String(spec.value));
   input.addEventListener("input",()=>{state[spec.key]=Number(input.value);output.textContent=input.value;redraw();});
   wrap.append(output,input);
  }
 }else if(spec.type==="select"){
  input=el("select");input.dataset.practiceParameter=spec.key;
  for(const [value,label] of spec.options){const option=el("option",label);option.value=value;input.append(option);}
  input.value=spec.value;
  input.addEventListener("change",()=>{state[spec.key]=input.value;redraw();});
  wrap.append(input);
 }else{
  input=el("input");input.type="text";input.value=spec.value;input.dataset.practiceParameter=spec.key;
  input.size=Math.min(44,Math.max(12,spec.value.length+2));
  input.addEventListener("input",()=>{state[spec.key]=input.value;redraw();});
  wrap.append(input);
 }
 container.append(wrap);
}

function drawLab(ui,spec,state){
 let result;
 try{result=spec.draw(state);}
 catch(error){result={code:"",steps:[],result:"Erreur : "+error.message};}
 ui.code.textContent=result.code||"";
 const nodes=(result.steps||[]).map(step=>el("code",step));
 nodes.push(el("strong","Résultat : "+result.result));
 ui.readout.replaceChildren(...nodes);
}

export function mountPracticeDemo(root,id){
 const spec=LABS[id];if(!spec)return false;
 root.replaceChildren();root.className="course-loop-demo course-practice-demo";
 const summary=el("summary","Laboratoire interactif : "+spec.title);
 const note=el("p","Modèle de référence calculé. Ce n’est pas l’exécution de ton programme.");
 const controls=el("div");controls.className="loop-controls";
 const code=el("pre");
 const readout=el("div");readout.className="loop-state";readout.setAttribute("role","status");
 root.append(summary,note,controls,code,readout);
 const state={};for(const control of spec.controls||[])state[control.key]=control.value;
 const ui={code,readout},redraw=()=>drawLab(ui,spec,state);
 for(const control of spec.controls||[])buildControl(controls,control,state,redraw);
 redraw();return true;
}
