// La place de chaque activité : après quelle leçon elle vient, et quel outil encore jamais enseigné elle demande.
// Données seules : l'accueil et les leçons lisent ce fichier sans charger le catalogue.
// `missions` : 5 au plus, dans l'ordre conseillé. `plus` : même leçon, pour qui en veut encore.
// Les missions écrites dans l'écran des leçons (lecon/missions-code.mjs), dans l'ordre conseillé, avec ce qu'elles exercent.
// Un même énoncé existe dans plusieurs langages : chaque langage a son propre résultat, « monnaie-python » ou « monnaie-js ».
// `enC` : les énoncés qui existent aussi en C, quand la leçon ne les a pas tous.
const deuxLangues=["js","python"],ecrites={
 "premiers-pas":{langues:deuxLangues,missions:{monnaie:"arithmetic",minuteur:"arithmetic",covoiturage:"arithmetic",echange:"assignment"}},
 conditions:{langues:deuxLangues,missions:{chauffage:"condition",colis:"condition",record:"condition",medaille:"condition"}},
 combiner:{langues:deuxLangues,missions:{karting:"condition",musee:"condition",equipes:"arithmetic",facteur:"condition"}},
 boucles:{langues:deuxLangues,missions:{pluie:"array-traversal",frigo:"array-traversal",valise:"array-traversal",sentier:"array-traversal"},enC:["pluie","frigo","valise","sentier"]},
 "tant-que":{langues:deuxLangues,missions:{marches:"loop-boundary",decollage:"loop-boundary",nenuphar:"loop-boundary",course:"loop-boundary"}},
 pile:{langues:[...deuxLangues,"c"],missions:{tirelire:"function-call",fois:"function-call",paire:"function-call"}},
 objets:{langues:deuxLangues,missions:{livre:"struct-fields",bus:"struct-fields",annuaire:"struct-fields",plantes:"struct-fields",tournoi:"struct-fields"},enC:["livre","bus","plantes"]}
};
export const natives=Object.freeze(Object.fromEntries(Object.entries(ecrites).flatMap(([lecon,e])=>[...e.langues,...(e.enC?["c"]:[])].flatMap(langue=>Object.entries(e.missions).filter(([base])=>e.langues.includes(langue)||e.enC.includes(base)).map(([base,concept])=>[base+"-"+langue,Object.freeze({base,lecon,langue,concept})])))));
const plan={
 "premiers-pas":{c:{missions:["f03","f05","f06","f08","f07"],plus:["f01","f02","f04"]}},
 conditions:{c:{missions:["f10","f11"],plus:[]}},
 combiner:{c:{missions:["f12","f13","f09"],plus:[]}},
 boucles:{c:{missions:["f14"],plus:[]},python:{missions:["python-stock"],plus:[]}},
 "tant-que":{c:{missions:["f15"],plus:[]}},
 fonctions:{
  c:{missions:["f19","f21","f23","f24","f30"],plus:["f16","f17","f20","f22","f18"]},
  js:{missions:["js-first","js-access","js-scores","js-cart","js-collatz"],plus:["js-two-fer","js-darts","js-diff-squares","js-leap","js-rain-drops"]},
  python:{missions:["python-hello","python-total","python-triangle","python-collatz","python-perfect-numbers"],plus:["python-two-fer","python-difference-of-squares","python-leap","python-raindrops"]}
 },
 texte:{
  c:{missions:["f28","f29"],plus:[]},
  js:{missions:["js-hamming","js-reverse-string","js-pangram"],plus:[]},
  python:{missions:["python-hamming","python-isogram","python-pangram"],plus:["python-armstrong","python-acronym","python-bob"]}
 },
 listes:{
  c:{missions:["f25","f27","f26"],plus:[]},
  js:{missions:["js-resistor-color","js-resistor-color-duo","js-high-scores"],plus:[]},
  python:{missions:["python-sum-of-multiples","python-anagram","python-matching-brackets"],plus:[]}
 },
 objets:{python:{missions:[],plus:["python-rna-transcription"]}},
 pointeurs:{c:{missions:["f31","f32","f33","f35","f36"],plus:["f37","f38","f39"]}},
 sql:{sql:{missions:["sql-stock","sql-out-of-stock","sql-top","sql-count-low","sql-total"],plus:["sql-max","sql-min","sql-average","sql-range","sql-between","sql-in","sql-like","sql-case"]}},
 web:{web:{missions:["web-hero","web-profile","web-cards","web-dashboard"],plus:[]}}
};
// Même exercice qu'un autre, à quelques mots près : il reste dans la bibliothèque, mais le chemin n'en propose qu'un.
export const doublons=Object.freeze({"c-hello":"f01","c-functions":"f16","c-budget":"f18","c-arrays":"f25"});

// Les outils qu'une activité demande et qu'aucune leçon n'enseigne avant elle. Chacun a sa fiche dans fiches-outils.mjs :
// un exemple, ce qu'il rend, l'erreur courante. L'élève la lit au-dessus de l'activité, avant de commencer.
const besoins={
 f02:["retour"],f04:["commentaire-c"],f07:["division-c"],f09:["division-c"],f15:["plus-plus"],f24:["plus-plus"],
 f25:["tableau-recu"],f26:["tableau-recu"],f27:["tableau-recu","plus-plus"],f28:["fin-texte"],f29:["fin-texte","plus-plus"],
 "js-first":["commentaire-js"],"js-scores":["si-court"],"js-cart":["pour-chaque-js","plus-egal"],"js-collatz":["different-js","division-js"],"js-leap":["vrai-faux-js"],"js-two-fer":["coller-js","defaut-js"],"js-rain-drops":["coller-js","texte-js"],
 "js-hamming":["different-js"],"js-reverse-string":["coller-js"],"js-pangram":["minuscules-js","contient-js","vrai-faux-js"],
 "js-resistor-color":["position"],"js-resistor-color-duo":["position"],"js-high-scores":["tri-js","couper"],
 "python-stock":["pour-chaque-python","commentaire-python"],"python-triangle":["pass","vrai-faux-python"],"python-collatz":["division-python","different-python","pass"],"python-perfect-numbers":["depart-range","pass"],
 "python-two-fer":["coller-python","defaut-python","pass"],"python-difference-of-squares":["pass"],"python-leap":["vrai-faux-python","pass"],"python-raindrops":["coller-python","texte-python","pass"],"python-sum-of-multiples":["pass"],
 "python-armstrong":["texte-python","nombre-python","puissance","vrai-faux-python","pass"],"python-hamming":["different-python","pass"],
 "python-isogram":["minuscules-python","lettre-python","contient-python","coller-python","vrai-faux-python","pass"],"python-pangram":["minuscules-python","contient-python","vrai-faux-python","pass"],
 "python-acronym":["remplacer","decouper","majuscules-python","coller-python","pass"],"python-bob":["nettoyer","tout-majuscule","fin-de-texte","pass"],
 "python-anagram":["tri-python","different-python","minuscules-python","pass"],"python-matching-brackets":["contient-python","different-python","vrai-faux-python","pass"],"python-rna-transcription":["cle-variable","coller-python","pass"],
 "sql-max":["max"],"sql-min":["min"],"sql-average":["moyenne"],"sql-range":["max","min"],"sql-between":["entre"],"sql-in":["parmi"],"sql-like":["motif"],"sql-case":["cas"],
 "web-hero":["fond","depliant"],"web-profile":["ancre"],"web-cards":["grille","petit-ecran"],"web-dashboard":["grille","petit-ecran"]
};

// Les missions écrites pour la leçon passent avant les activités plus anciennes : la première est toujours un programme à réparer.
for(const [id,m] of Object.entries(natives).reverse())((plan[m.lecon]??={})[m.langue]??={missions:[],plus:[]}).missions.unshift(id);
const vide=Object.freeze({missions:Object.freeze([]),plus:Object.freeze([])}),places=new Map();
for(const [lecon,langues] of Object.entries(plan))for(const [langue,rang] of Object.entries(langues)){
 Object.freeze(rang.missions);Object.freeze(rang.plus);
 for(const id of [...rang.missions,...rang.plus]){if(places.has(id))throw Error("Activité placée deux fois : "+id);places.set(id,Object.freeze({id,lecon,langue,conseillee:rang.missions.includes(id)}));}
}
// Un outil est présenté en entier la première fois sur le chemin, puis rappelé. Une mission « en plus » peut être sautée :
// elle ne compte pas comme une première fois pour les missions conseillées.
const presentes=new Map();
{const vus=new Set();for(const langues of Object.values(plan)){const voir=(ids,garde)=>{for(const id of ids)presentes.set(id,Object.freeze((Object.hasOwn(besoins,id)?besoins[id]:[]).map(cle=>{const premiere=!vus.has(cle)&&!garde.has(cle);garde.add(cle);return Object.freeze({cle,premiere});})));};
 for(const rang of Object.values(langues)){voir(rang.missions,vus);voir(rang.plus,new Set(vus));}}}
export const outilsDe=id=>presentes.get(id)||vide.missions;
// Ce qu'une ancienne activité fait vraiment écrire. Absentes : celles où l'on retouche un code déjà fait, ou dont la page n'est pas testée.
const parNotion={
 "ecrire-fonction":["f16","f17","f18","f19","f20","f21","f22","f23","f24","f30","js-first","js-access","js-scores","js-cart","js-collatz","js-two-fer","js-darts","js-diff-squares","js-leap","js-rain-drops","js-resistor-color","js-resistor-color-duo","js-high-scores","python-total","python-triangle","python-collatz","python-perfect-numbers","python-two-fer","python-difference-of-squares","python-leap","python-raindrops","python-sum-of-multiples","python-armstrong","python-rna-transcription"],
 "ecrire-texte":["f28","f29","js-hamming","js-reverse-string","js-pangram","python-hamming","python-isogram","python-pangram","python-acronym","python-bob"],
 "ecrire-boucle":["f25","f26","f27"],"ecrire-liste":["python-anagram","python-matching-brackets"],"ecrire-pointeur":["f32","f33","f35","f36","f37"],
 "ecrire-sql":["sql-stock","sql-out-of-stock","sql-top","sql-count-low","sql-total","sql-max","sql-min","sql-average","sql-range","sql-between","sql-in","sql-like","sql-case"]
};
export const notionsAnciennes=Object.freeze(Object.fromEntries(Object.entries(parNotion).flatMap(([n,ids])=>ids.map(id=>[id,n]))));
export const placeDe=id=>places.get(id)||null;
export const placees=()=>[...places.keys()];
export const languesMissions=lecon=>Object.keys(Object.hasOwn(plan,lecon)?plan[lecon]:{});
// Une leçon sans choix de langage (SQL, web, pointeurs) a une seule liste.
export function missionsDe(lecon,langue){
 const l=languesMissions(lecon);if(!l.length)return vide;
 return plan[lecon][l.includes(langue)?langue:["sql","web","pointeurs"].includes(lecon)?l[0]:""]||vide;
}
