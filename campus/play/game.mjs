import {lessons} from "../fondations/curriculum.mjs";
import {trainingLessons} from "../fondations/training.mjs";
import {directory,languages} from "../essentiel/directory.mjs";
import {getGuidedLesson} from "../learning.mjs";
import {activityHref} from "../learning-engine/universal-applications.mjs";
export const LEGACY_PLAY_KEY="devlab-play-v1", PLAY_KEY="devlab-play-v2", XP=20;
const originals=[
 {id:"f08",kind:"Sortie du code",code:'int score = 5;\nscore += 3;\nprintf("%d", score);',question:"Que va afficher ce code ?",options:["5","8","3"],correct:1,explanation:"+= ajoute 3 à la valeur actuelle : 5 + 3 = 8."},
 {id:"f14",kind:"Prédiction",code:'int i;\nfor (i = 0; i < 3; i++) {\n    printf("%d", i);\n}',question:"Quelle suite apparaît dans le terminal ?",options:["0123","123","012"],correct:2,explanation:"i commence à 0. La condition i < 3 exclut 3."},
 {id:"python-total",kind:"Sortie du code",code:"def total(prix, quantite):\n    return prix * quantite\n\nprint(total(4, 3))",question:"Quel est le résultat ?",options:["7","12","43"],correct:1,explanation:"La fonction multiplie le prix par la quantité : 4 × 3 = 12."},
 {id:"python-stock",kind:"Chasse au bug",code:"for q in [2, 5, 8]:\n    if q <= 5:\n        print(q)",question:"Comment afficher seulement les valeurs strictement inférieures à 5 ?",options:["if q < 5:","if q == 5:","if q > 5:"],correct:0,explanation:"< exclut la valeur 5, contrairement à <=."},
 {id:"sql-stock",kind:"Chasse au bug",code:"SELECT nom FROM stock\nWHERE quantite > 5;",question:"Quelle condition sélectionne les stocks inférieurs à 5 ?",options:["quantite = 5","quantite < 5","quantite >= 5"],correct:1,explanation:"WHERE filtre les lignes ; < sélectionne uniquement les valeurs inférieures au seuil."},
 {id:"sql-total",kind:"Compléter le code",code:"SELECT _____(quantite)\nFROM stock;",question:"Quelle fonction additionne les quantités ?",options:["COUNT","MAX","SUM"],correct:2,explanation:"SUM additionne les valeurs, COUNT compte les lignes et MAX sélectionne la plus grande."},
 {id:"js-first",kind:"Sortie du code",code:"function double(n) {\n  return n * 2;\n}\nconsole.log(double(6));",question:"Que va afficher la console ?",options:["6","12","8"],correct:1,explanation:"La fonction reçoit 6 et retourne 6 × 2."},
 {id:"web-hero",kind:"Compléter le code",code:"<h1>Bonjour</h1>\n<p>Mon premier site</p>",question:"Quelle balise contient le titre principal ?",options:["<p>","<h1>","<body>"],correct:1,explanation:"h1 représente le titre principal ; p représente un paragraphe."}
];
originals.push(
 {id:"python-hello",kind:"Sortie du code",code:"def nombre():\n    return 7\nprint(nombre() + 2)",question:"Que va afficher ce programme ?",options:["7","9","2"],correct:1,explanation:"return transmet 7 à l’appelant, qui ajoute ensuite 2."},
 {id:"python-leap",kind:"Prédiction",code:"print(1900 % 400 == 0)",question:"Quel booléen est affiché ?",options:["True","False","1900"],correct:1,explanation:"1900 n’est pas divisible par 400."},
 {id:"python-two-fer",kind:"Sortie du code",code:"def salut(nom='ami'):\n    return nom\nprint(salut())",question:"Quel texte est affiché ?",options:["nom","ami","salut"],correct:1,explanation:"Sans argument, le paramètre prend sa valeur par défaut."}
);
const rows=directory(),byId=new Map(rows.map(r=>[r.id,r]));
const fromC=[...lessons,...trainingLessons].filter(l=>!originals.some(q=>q.id===l.id)).map(l=>({id:l.id,kind:"Question de logique",question:l.prediction.question,options:l.prediction.options,correct:l.prediction.correct,explanation:l.prediction.explanation}));
const fromProjects=rows.filter(r=>!originals.some(q=>q.id===r.id)&&getGuidedLesson(r.id)).map(r=>{const q=getGuidedLesson(r.id).question;return {id:r.id,kind:"Question de logique",question:q.prompt,options:q.options,correct:q.correct,explanation:q.explanation};});
const cards=[...originals,...fromC,...fromProjects].map(q=>Object.freeze({...q,activityId:q.id,version:1,type:"choice",options:Object.freeze([...q.options]),language:byId.get(q.id).language,title:byId.get(q.id).title,href:activityHref(q.id)}));
export const missions=Object.freeze(cards);
export const pilotVariants=Object.freeze([
 Object.freeze({id:"c-functions:order:v1",activityId:"c-functions",version:1,type:"order",language:"c",question:"Assemble la fonction qui double un nombre.",lines:Object.freeze(["int doubler(int n) {","    return n * 2;","}"]),initial:Object.freeze([2,0,1]),explanation:"La signature ouvre la fonction, return transmet le double et l’accolade ferme le bloc."}),
 Object.freeze({id:"c-functions:compile:v1",activityId:"c-functions",version:1,type:"code",language:"c",question:"Fais fonctionner doubler(n).",explanation:"Le vrai compilateur vérifie plusieurs entrées."})
]);
export const registry=Object.freeze([...missions,...pilotVariants]);
const known=new Set(registry.map(q=>q.id));
export function normalizePlay(raw){return {version:2,solved:[1,2].includes(raw?.version)&&Array.isArray(raw.solved)?[...new Set(raw.solved.filter(id=>known.has(id)))]:[]};}
function readKey(storage,key){try{return normalizePlay(JSON.parse(storage.getItem(key)));}catch{return normalizePlay(null);}}
export function readPlay(storage){return {version:2,solved:[...new Set([...readKey(storage,LEGACY_PLAY_KEY).solved,...readKey(storage,PLAY_KEY).solved])]};}
export function saveWin(storage,state,id){const old=normalizePlay(state),disk=readPlay(storage),solved=[...new Set([...old.solved,...disk.solved])];if(!known.has(id))return {state:{version:2,solved},earned:0,saved:false};const earned=solved.includes(id)?0:XP;if(earned)solved.push(id);const next={version:2,solved};let saved=false;try{storage.setItem(PLAY_KEY,JSON.stringify(next));saved=true;}catch{}return {state:next,earned,saved};}
export function missionResult(id,choice){const q=missions.find(x=>x.id===id);if(!q||!Number.isInteger(choice)||choice<0||choice>=q.options.length)return null;return {correct:choice===q.correct,explanation:q.explanation};}
export function chooseRound(language,state,size=3){const solved=new Set(normalizePlay(state).solved),pool=missions.filter(q=>!language||q.language===language),fresh=pool.filter(q=>!solved.has(q.id));return [...fresh,...pool.filter(q=>solved.has(q.id))].slice(0,Math.max(0,Math.min(3,Number.isInteger(size)?size:3)));}
export function playStats(state){const solved=new Set(normalizePlay(state).solved);return {xp:solved.size*XP,solved:solved.size,total:registry.length,coverage:rows.filter(r=>registry.some(q=>q.activityId===r.id)).length,activities:rows.length,worlds:languages.map(l=>({...l,missions:registry.filter(q=>q.language===l.id).length,solved:registry.filter(q=>q.language===l.id&&solved.has(q.id)).length,activities:rows.filter(r=>r.language===l.id).length}))};}

export function moveLine(order,from,to){if(!Array.isArray(order)||!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=order.length||to>=order.length)return order;const next=[...order];next.splice(to,0,next.splice(from,1)[0]);return next;}
export function checkOrder(id,order){const q=pilotVariants.find(q=>q.id===id&&q.type==="order");if(!q||!Array.isArray(order)||order.length!==q.lines.length||new Set(order).size!==q.lines.length||order.some(n=>!Number.isInteger(n)||n<0||n>=q.lines.length))return null;return {correct:order.every((n,i)=>n===i),explanation:q.explanation};}
