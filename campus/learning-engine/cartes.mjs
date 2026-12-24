// La place de chaque activité : après quelle leçon elle vient, et quel outil encore jamais enseigné elle demande.
// Données seules : l'accueil et les leçons lisent ce fichier sans charger le catalogue.
// `missions` : 5 au plus, dans l'ordre conseillé. `plus` : même leçon, pour qui en veut encore.
const plan={
 "premiers-pas":{c:{missions:["f03","f06","f08","f07","f09"],plus:["f01","f02","f04","f05"]}},
 conditions:{c:{missions:["f10","f11","f12","f13"],plus:[]}},
 boucles:{c:{missions:["f14"],plus:[]},python:{missions:["python-stock"],plus:[]}},
 "tant-que":{c:{missions:["f15"],plus:[]}},
 fonctions:{
  c:{missions:["f19","f21","f23","f24","f30"],plus:["f16","f17","f20","f22","f18"]},
  js:{missions:["js-first","js-access","js-scores","js-cart","js-collatz"],plus:["js-two-fer","js-darts","js-diff-squares","js-leap","js-rain-drops"]},
  python:{missions:["python-hello","python-total","python-triangle","python-collatz","python-perfect-numbers"],plus:["python-two-fer","python-difference-of-squares","python-leap","python-raindrops","python-sum-of-multiples","python-armstrong"]}
 },
 texte:{
  c:{missions:["f28","f29"],plus:[]},
  js:{missions:["js-hamming","js-reverse-string","js-pangram"],plus:[]},
  python:{missions:["python-hamming","python-isogram","python-pangram"],plus:["python-acronym","python-bob"]}
 },
 listes:{
  c:{missions:["f25","f27","f26"],plus:[]},
  js:{missions:["js-resistor-color","js-resistor-color-duo","js-high-scores"],plus:[]},
  python:{missions:["python-anagram","python-matching-brackets"],plus:[]}
 },
 objets:{python:{missions:["python-rna-transcription"],plus:[]}},
 pointeurs:{c:{missions:["f31","f32","f33","f35","f36"],plus:["f37","f38","f39"]}},
 sql:{sql:{missions:["sql-stock","sql-out-of-stock","sql-top","sql-count-low","sql-total"],plus:["sql-max","sql-min","sql-average","sql-range","sql-between","sql-in","sql-like","sql-case"]}},
 web:{web:{missions:["web-hero","web-profile","web-cards","web-dashboard"],plus:[]}}
};
// Même exercice qu'un autre, à quelques mots près : il reste dans la bibliothèque, mais le chemin n'en propose qu'un.
export const doublons=Object.freeze({"c-hello":"f01","c-functions":"f16","c-budget":"f18","c-arrays":"f25"});

// Les outils qu'aucune leçon n'enseigne encore. L'élève les lit avant de commencer, jamais après avoir échoué.
export const outils=Object.freeze({
 reste:"% donne le reste d’une division. 7 % 3 vaut 1, et 6 % 3 vaut 0.",
 "division-c":"En C, diviser deux entiers garde la partie entière. 7 / 2 vaut 3.",
 "division-python":"// divise en gardant la partie entière. 7 // 2 vaut 3.",
 "et-c":"&& veut dire « et ». Les deux conditions doivent être vraies.",
 "et-python":"and veut dire « et ». Les deux conditions doivent être vraies.",
 "ou-c":"|| veut dire « ou ». Une seule condition vraie suffit.",
 commentaire:"Ce qui suit // est une note pour les humains. Le programme l’ignore.",
 retour:"\\n passe à la ligne suivante dans un texte.",
 "tableau-recu":"int *valeurs reçoit un tableau. Dans la fonction, valeurs[i] lit une case, comme d’habitude.",
 "fin-texte":"En C, un texte finit par un 0 invisible. C’est là qu’on s’arrête.",
 defaut:"Un paramètre peut avoir une valeur de secours : nom = \"you\" sert quand l’appel ne donne rien.",
 "texte-js":"String(12) transforme le nombre 12 en texte.",
 "texte-python":"str(12) transforme le nombre 12 en texte.",
 puissance:"** calcule une puissance. 2 ** 3 vaut 8.",
 "minuscules-js":"texte.toLowerCase() donne le même texte en minuscules.",
 "minuscules-python":"texte.lower() donne le même texte en minuscules.",
 "lettre-python":"lettre.isalpha() est vrai seulement pour une lettre.",
 "contient-js":"texte.includes(\"a\") est vrai si le texte contient a.",
 "contient-python":"\"a\" in texte est vrai si le texte contient a.",
 decouper:"phrase.split() découpe une phrase en une liste de mots.",
 phrase:"strip() enlève les espaces autour, isupper() repère les majuscules, endswith(\"?\") regarde la fin.",
 position:"liste.indexOf(\"rouge\") donne le numéro de la case où se trouve rouge.",
 "tri-js":"[...notes].sort((a, b) => b - a) donne une copie triée, du plus grand au plus petit.",
 "tri-python":"sorted(mot) donne les lettres du mot dans l’ordre alphabétique.",
 max:"MAX(quantite) garde la plus grande valeur.",
 min:"MIN(quantite) garde la plus petite valeur.",
 moyenne:"AVG(quantite) calcule la moyenne.",
 entre:"BETWEEN 1 AND 5 garde les valeurs de 1 à 5, bornes comprises.",
 parmi:"IN ('Souris', 'Ecran') garde les lignes dont la valeur est dans la liste.",
 motif:"LIKE '%a%' garde les textes qui contiennent a.",
 cas:"CASE WHEN … THEN … ELSE … END choisit une valeur selon une condition."
});
const nouveaux={
 f02:["retour"],f04:["commentaire"],f07:["division-c"],f09:["reste"],f12:["et-c"],f13:["ou-c"],f17:["reste"],f18:["et-c"],f20:["reste"],f22:["et-c"],
 f25:["tableau-recu"],f26:["tableau-recu"],f27:["tableau-recu"],f28:["fin-texte"],f29:["fin-texte"],f36:["ou-c"],f37:["ou-c"],f38:["ou-c"],
 "js-two-fer":["defaut"],"js-leap":["reste"],"js-rain-drops":["reste","texte-js"],"js-collatz":["reste"],"js-pangram":["minuscules-js","contient-js"],"js-resistor-color":["position"],"js-resistor-color-duo":["position"],"js-high-scores":["tri-js"],
 "python-two-fer":["defaut"],"python-triangle":["et-python"],"python-collatz":["reste","division-python"],"python-perfect-numbers":["reste"],"python-leap":["reste"],"python-raindrops":["reste","texte-python"],"python-sum-of-multiples":["reste"],"python-armstrong":["texte-python","puissance"],
 "python-isogram":["minuscules-python","lettre-python","contient-python"],"python-pangram":["minuscules-python","contient-python"],"python-acronym":["decouper"],"python-bob":["phrase"],"python-anagram":["tri-python","minuscules-python"],"python-matching-brackets":["contient-python"],
 "sql-max":["max"],"sql-min":["min"],"sql-average":["moyenne"],"sql-range":["max","min"],"sql-between":["entre"],"sql-in":["parmi"],"sql-like":["motif"],"sql-case":["cas"]
};
export const nouveautes=id=>(Object.hasOwn(nouveaux,id)?nouveaux[id]:[]).map(k=>outils[k]);

const vide=Object.freeze({missions:Object.freeze([]),plus:Object.freeze([])}),places=new Map();
for(const [lecon,langues] of Object.entries(plan))for(const [langue,rang] of Object.entries(langues)){
 Object.freeze(rang.missions);Object.freeze(rang.plus);
 for(const id of [...rang.missions,...rang.plus]){if(places.has(id))throw Error("Activité placée deux fois : "+id);places.set(id,Object.freeze({id,lecon,langue,conseillee:rang.missions.includes(id)}));}
}
export const placeDe=id=>places.get(id)||null;
export const placees=()=>[...places.keys()];
export const languesMissions=lecon=>Object.keys(Object.hasOwn(plan,lecon)?plan[lecon]:{});
// Une leçon sans choix de langage (SQL, web, pointeurs) a une seule liste.
export function missionsDe(lecon,langue){
 const l=languesMissions(lecon);if(!l.length)return vide;
 return plan[lecon][l.includes(langue)?langue:["sql","web","pointeurs"].includes(lecon)?l[0]:""]||vide;
}
