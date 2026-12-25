// Une fiche par outil qu'aucune leçon n'enseigne avant l'activité qui le demande : une idée, un exemple, ce qu'il rend, l'erreur courante.
// Une seule fiche par outil, réutilisée partout. Les tests exécutent chaque exemple et comparent avec `rend`.
// Quelle activité demande quoi : cartes.mjs. Affichage : retour-missions.mjs, au-dessus de l'activité.
import {outilsDe} from "./cartes.mjs";
const f=String.raw;
export const fiches=Object.freeze({
 /* C */
 "division-c":{langue:"c",nom:"Diviser des entiers",dit:"En C, diviser deux entiers garde la partie entière.",code:f`int parts = 7 / 2;
printf("%d\n", parts);`,rend:"3",erreur:"Attendre 3.5. Avec des int, ce qui suit la virgule disparaît."},
 retour:{langue:"c",nom:"Passer à la ligne",dit:"\\n passe à la ligne suivante dans un texte.",code:f`printf("Un\nDeux\n");`,rend:"Un\nDeux",erreur:"Écrire /n. La barre penche de l’autre côté : \\n."},
 "commentaire-c":{langue:"c",nom:"Écrire un commentaire",dit:"Ce qui suit // est une note pour les humains. Le programme l’ignore.",code:f`// printf("Un\n");
printf("Deux\n");`,rend:"Deux",erreur:"Laisser // devant une ligne que tu veux lancer. Elle ne fera rien."},
 "plus-plus":{langue:"c",nom:"Ajouter ou retirer 1",dit:"compte++ ajoute 1 à compte. compte-- lui retire 1.",code:f`int compte = 5;
compte++;
printf("%d\n", compte);`,rend:"6",erreur:"Écrire compte = compte++. La ligne compte++ suffit, sans le signe =."},
 "tableau-recu":{langue:"c",nom:"Donner un tableau à une fonction",dit:"int *valeurs reçoit un tableau. Dans la fonction, valeurs[i] lit une case, comme d’habitude.",code:f`#include <stdio.h>
int deuxieme(int *valeurs) {
  return valeurs[1];
}
int main(void) {
  int notes[3] = {12, 8, 15};
  printf("%d\n", deuxieme(notes));
  return 0;
}`,rend:"8",erreur:"Écrire valeurs sans crochets : c’est le tableau entier, pas une case."},
 "fin-texte":{langue:"c",nom:"Trouver la fin d’un texte",dit:"char *texte reçoit un texte. Il finit par un 0 invisible. C’est là qu’on s’arrête.",code:f`#include <stdio.h>
int fini(char *texte, int i) {
  if (texte[i] == 0) {
    return 1;
  }
  return 0;
}
int main(void) {
  printf("%d\n", fini("chat", 3));
  printf("%d\n", fini("chat", 4));
  return 0;
}`,rend:"0\n1",erreur:"Chercher '0' entre apostrophes : c’est le chiffre zéro écrit, pas la fin du texte."},

 /* JavaScript */
 "commentaire-js":{langue:"js",nom:"Lire un commentaire",dit:"Ce qui suit // est une note pour les humains. Le programme l’ignore.",code:f`// Cette ligne ne fait rien
console.log("Bonjour");`,rend:"Bonjour",erreur:"Écrire ton code sur la même ligne, après //. Il serait ignoré aussi."},
 "si-court":{langue:"js",nom:"Un if sur une ligne",dit:"Quand un if n’a qu’une seule instruction, elle peut suivre sur la même ligne, sans accolades.",code:f`let age = 20;
if (age >= 18) console.log("majeur");`,rend:"majeur",erreur:"Ajouter une deuxième instruction dessous : sans accolades, elle est exécutée dans tous les cas."},
 "pour-chaque-js":{langue:"js",nom:"Parcourir sans numéro",dit:"for (const x of liste) donne chaque valeur, l’une après l’autre, sans passer par son numéro.",code:f`for (const note of [12, 8]) {
  console.log(note);
}`,rend:"12\n8",erreur:"Prendre note pour un numéro de case. C’est déjà la valeur."},
 "plus-egal":{langue:"js",nom:"Ajouter à une variable",dit:"total += 5 veut dire total = total + 5.",code:f`let total = 10;
total += 5;
console.log(total);`,rend:"15",erreur:"Écrire total =+ 5. total reçoit alors 5, et l’ancienne valeur est perdue."},
 "different-js":{langue:"js",nom:"Tester si c’est différent",dit:"a !== b est vrai quand les deux valeurs sont différentes.",code:f`let lettre = "a";
if (lettre !== "b") {
  console.log("autre lettre");
}`,rend:"autre lettre",erreur:"Écrire !=== ou =!=. Il y a un seul !, au début."},
 "division-js":{langue:"js",nom:"Diviser",dit:"/ divise. Le résultat peut avoir une virgule.",code:f`console.log(10 / 2);
console.log(7 / 2);`,rend:"5\n3.5",erreur:"Confondre avec %. 7 / 2 donne la part, 7 % 2 donne le reste."},
 "vrai-faux-js":{langue:"js",nom:"Renvoyer vrai ou faux",dit:"true veut dire vrai, false veut dire faux. Une fonction peut renvoyer l’un ou l’autre.",code:f`function majeur(age) {
  if (age >= 18) {
    return true;
  }
  return false;
}
console.log(majeur(20));
console.log(majeur(12));`,rend:"true\nfalse",erreur:"Écrire \"false\" entre guillemets : c’est alors un texte, et un if le prend pour vrai."},
 "coller-js":{langue:"js",nom:"Coller des textes",dit:"Entre deux textes, + les colle. \"\" est un texte vide : un bon départ pour en construire un.",code:f`let mot = "";
mot = mot + "Bon";
mot = mot + "jour";
console.log(mot);`,rend:"Bonjour",erreur:"Oublier l’espace. \"Bon\" + \"jour\" donne Bonjour, et \"Salut\" + \"Lina\" donne SalutLina."},
 "defaut-js":{langue:"js",nom:"Prévoir une valeur de secours",dit:"Un paramètre peut avoir une valeur de secours. Elle sert seulement si l’appel ne donne rien.",code:f`function salut(nom = "toi") {
  return "Salut " + nom;
}
console.log(salut());
console.log(salut("Lina"));`,rend:"Salut toi\nSalut Lina",erreur:"Écrire toi dans le return : le prénom reçu ne servirait jamais. Utilise nom."},
 "texte-js":{langue:"js",nom:"Changer un nombre en texte",dit:"String(12) transforme le nombre 12 en texte.",code:f`let age = String(12);
console.log(age + age);`,rend:"1212",erreur:"Oublier String : 12 + 12 donne 24, alors que deux textes se collent."},
 "minuscules-js":{langue:"js",nom:"Passer en minuscules",dit:"texte.toLowerCase() donne le même texte en minuscules.",code:f`let nom = "LiNa";
let petit = nom.toLowerCase();
console.log(petit);
console.log(nom);`,rend:"lina\nLiNa",erreur:"Croire que nom a changé. Il faut ranger le résultat dans une variable."},
 "contient-js":{langue:"js",nom:"Chercher dans un texte",dit:"texte.includes(\"a\") est vrai si le texte contient a.",code:f`let mot = "tigre";
console.log(mot.includes("g"));
console.log(mot.includes("a"));`,rend:"true\nfalse",erreur:"Oublier que A et a sont deux lettres différentes. Passe d’abord le texte en minuscules."},
 position:{langue:"js",nom:"Trouver un numéro de case",dit:"liste.indexOf(\"thé\") donne le numéro de la case où se trouve thé.",code:f`const boissons = ["eau", "thé", "jus"];
console.log(boissons.indexOf("thé"));
console.log(boissons.indexOf("lait"));`,rend:"1\n-1",erreur:"Compter à partir de 1. La première case porte le numéro 0, et -1 veut dire « absent »."},
 "tri-js":{langue:"js",nom:"Trier une liste de nombres",dit:"sort range la liste. (a, b) => b - a demande du plus grand au plus petit. [...notes] fait une copie.",code:f`const notes = [9, 15, 12];
const triees = [...notes].sort((a, b) => b - a);
console.log(triees.join(", "));
console.log(notes.join(", "));`,rend:"15, 12, 9\n9, 15, 12",erreur:"Écrire sort() tout seul : les nombres sont alors rangés comme des mots, et 15 passe avant 9."},
 couper:{langue:"js",nom:"Garder le début d’une liste",dit:"liste.slice(0, 2) garde les 2 premières cases. S’il y en a moins, elle garde tout.",code:f`const file = [4, 7, 1, 8];
const debut = file.slice(0, 2);
console.log(debut.join(", "));`,rend:"4, 7",erreur:"Croire que la case 2 est gardée. slice(0, 2) prend les cases 0 et 1."},

 /* Python */
 pass:{langue:"python",nom:"Remplacer pass",dit:"pass ne fait rien. Il garde la place en attendant ton code : efface-le et écris le tien.",code:f`def double(n):
    pass
print(double(4))`,rend:"None",erreur:"Écrire sous pass avec un autre décalage. Garde les 4 espaces."},
 "commentaire-python":{langue:"python",nom:"Lire un commentaire",dit:"Ce qui suit # est une note pour les humains. Le programme l’ignore.",code:f`# Cette ligne ne fait rien
print("Bonjour")`,rend:"Bonjour",erreur:"Écrire ton code sur la même ligne, après #. Il serait ignoré aussi."},
 "pour-chaque-python":{langue:"python",nom:"Parcourir sans numéro",dit:"for x in liste donne chaque valeur, l’une après l’autre, sans passer par son numéro.",code:f`for note in [12, 8]:
    print(note)`,rend:"12\n8",erreur:"Prendre note pour un numéro de case. C’est déjà la valeur."},
 "different-python":{langue:"python",nom:"Tester si c’est différent",dit:"a != b est vrai quand les deux valeurs sont différentes.",code:f`lettre = "a"
if lettre != "b":
    print("autre lettre")`,rend:"autre lettre",erreur:"Écrire =!. Le point d’exclamation vient en premier."},
 "division-python":{langue:"python",nom:"Diviser sans virgule",dit:"// divise en gardant la partie entière. / garde la virgule.",code:f`print(7 // 2)
print(8 / 2)`,rend:"3\n4.0",erreur:"Écrire / : même quand la division tombe juste, Python répond 4.0 au lieu de 4."},
 "depart-range":{langue:"python",nom:"Choisir le premier numéro",dit:"range(1, 4) commence à 1 et s’arrête avant 4.",code:f`for i in range(1, 4):
    print(i)`,rend:"1\n2\n3",erreur:"Attendre 4 dans la liste. Le deuxième nombre n’est jamais donné."},
 "vrai-faux-python":{langue:"python",nom:"Renvoyer vrai ou faux",dit:"True veut dire vrai, False veut dire faux. Une fonction peut renvoyer l’un ou l’autre.",code:f`def majeur(age):
    if age >= 18:
        return True
    return False
print(majeur(20))
print(majeur(12))`,rend:"True\nFalse",erreur:"Oublier la majuscule. Python connaît True, pas true."},
 "coller-python":{langue:"python",nom:"Coller des textes",dit:"Entre deux textes, + les colle. \"\" est un texte vide : un bon départ pour en construire un.",code:f`mot = ""
mot = mot + "Bon"
mot = mot + "jour"
print(mot)`,rend:"Bonjour",erreur:"Coller un texte et un nombre : \"age\" + 12 arrête Python avec TypeError."},
 "defaut-python":{langue:"python",nom:"Prévoir une valeur de secours",dit:"Un paramètre peut avoir une valeur de secours. Elle sert seulement si l’appel ne donne rien.",code:f`def salut(nom="toi"):
    return "Salut " + nom
print(salut())
print(salut("Lina"))`,rend:"Salut toi\nSalut Lina",erreur:"Écrire toi dans le return : le prénom reçu ne servirait jamais. Utilise nom."},
 "texte-python":{langue:"python",nom:"Changer un nombre en texte",dit:"str(12) transforme le nombre 12 en texte.",code:f`age = str(12)
print(age + age)
print(len(age))`,rend:"1212\n2",erreur:"Demander len(12). Un nombre n’a pas de longueur, son texte en a une."},
 "nombre-python":{langue:"python",nom:"Changer un texte en nombre",dit:"int(\"7\") transforme le texte 7 en nombre.",code:f`chiffre = "7"
print(int(chiffre) + 1)`,rend:"8",erreur:"Calculer avec le texte : \"7\" + 1 arrête Python avec TypeError."},
 puissance:{langue:"python",nom:"Calculer une puissance",dit:"2 ** 3 veut dire 2 * 2 * 2.",code:"print(2 ** 3)",rend:"8",erreur:"Écrire 2 * 3, qui vaut 6. Il faut deux étoiles."},
 "minuscules-python":{langue:"python",nom:"Passer en minuscules",dit:"texte.lower() donne le même texte en minuscules.",code:f`nom = "LiNa"
petit = nom.lower()
print(petit)
print(nom)`,rend:"lina\nLiNa",erreur:"Croire que nom a changé. Il faut ranger le résultat dans une variable."},
 "majuscules-python":{langue:"python",nom:"Passer en majuscules",dit:"texte.upper() donne le même texte en majuscules.",code:f`nom = "lina"
print(nom[0].upper())`,rend:"L",erreur:"Oublier les parenthèses : sans elles, rien n’est transformé."},
 "lettre-python":{langue:"python",nom:"Reconnaître une lettre",dit:"signe.isalpha() est vrai seulement pour une lettre.",code:f`print("a".isalpha())
print("-".isalpha())`,rend:"True\nFalse",erreur:"Croire qu’un espace ou un tiret compte comme une lettre."},
 "contient-python":{langue:"python",nom:"Chercher dans un texte",dit:"\"g\" in mot est vrai si le mot contient g.",code:f`mot = "tigre"
print("g" in mot)
print("a" in mot)`,rend:"True\nFalse",erreur:"Oublier que A et a sont deux lettres différentes."},
 remplacer:{langue:"python",nom:"Remplacer un signe",dit:"texte.replace(\"-\", \" \") met un espace à la place de chaque tiret.",code:f`mot = "porte-clé"
print(mot.replace("-", " "))`,rend:"porte clé",erreur:"Inverser les deux : on donne d’abord ce qu’on cherche, puis ce qu’on met à la place."},
 decouper:{langue:"python",nom:"Découper en mots",dit:"phrase.split() découpe une phrase en une liste de mots.",code:f`mots = "le chat dort".split()
print(len(mots))
print(mots[1])`,rend:"3\nchat",erreur:"Prendre mots[1] pour le premier mot. La première case porte le numéro 0."},
 nettoyer:{langue:"python",nom:"Enlever les espaces autour",dit:"texte.strip() enlève les espaces au début et à la fin.",code:f`reponse = "  oui  "
print(reponse.strip())
print(len("   ".strip()))`,rend:"oui\n0",erreur:"Comparer à \"\" sans nettoyer : un texte fait d’espaces n’est pas vide."},
 "tout-majuscule":{langue:"python",nom:"Reconnaître des majuscules",dit:"texte.isupper() est vrai si toutes les lettres sont en majuscules.",code:f`print("STOP !".isupper())
print("Stop !".isupper())
print("123".isupper())`,rend:"True\nFalse\nFalse",erreur:"Oublier qu’il faut au moins une lettre : \"123\" donne False."},
 "fin-de-texte":{langue:"python",nom:"Regarder la fin d’un texte",dit:"texte.endswith(\"?\") est vrai si le texte finit par un point d’interrogation.",code:f`print("Ça va ?".endswith("?"))
print("Ça va.".endswith("?"))`,rend:"True\nFalse",erreur:"Laisser un espace après le ? : le texte ne finit plus par ?."},
 "tri-python":{langue:"python",nom:"Trier les lettres d’un mot",dit:"sorted(mot) donne les lettres du mot dans l’ordre alphabétique.",code:f`print(sorted("chat"))
print(sorted("chat") == sorted("tach"))`,rend:"['a', 'c', 'h', 't']\nTrue",erreur:"Attendre un mot : le résultat est une liste de lettres."},
 "cle-variable":{langue:"python",nom:"Lire une fiche avec une variable",dit:"La clé peut être dans une variable. On l’écrit alors sans guillemets.",code:f`prix = {"pomme": 2, "poire": 3}
fruit = "poire"
print(prix[fruit])`,rend:"3",erreur:"Écrire prix[\"fruit\"] : Python cherche une clé nommée fruit et s’arrête avec KeyError."},

 /* SQL */
 max:{langue:"sql",nom:"Garder la plus grande valeur",dit:"MAX(quantite) donne la plus grande valeur de la colonne.",code:`SELECT MAX(quantite)
FROM stock
WHERE quantite < 10;`,rend:"3",erreur:"Attendre toutes les lignes. MAX n’en rend qu’une seule."},
 min:{langue:"sql",nom:"Garder la plus petite valeur",dit:"MIN(quantite) donne la plus petite valeur de la colonne.",code:`SELECT MIN(quantite)
FROM stock
WHERE quantite > 0;`,rend:"3",erreur:"Oublier que 0 est une valeur. Sans WHERE, c’est 0 qui sort ici."},
 moyenne:{langue:"sql",nom:"Calculer une moyenne",dit:"AVG(quantite) calcule la moyenne de la colonne.",code:`SELECT AVG(quantite)
FROM stock
WHERE quantite > 0;`,rend:"7.5",erreur:"Oublier les lignes à 0 : elles comptent aussi, et font baisser la moyenne."},
 entre:{langue:"sql",nom:"Garder un intervalle",dit:"BETWEEN 3 AND 20 garde les valeurs de 3 à 20, limites comprises.",code:`SELECT nom
FROM stock
WHERE quantite BETWEEN 3 AND 20
ORDER BY nom;`,rend:"Clavier\nSouris",erreur:"Mettre la plus grande limite en premier : plus rien ne sort."},
 parmi:{langue:"sql",nom:"Choisir dans une liste",dit:"IN garde les lignes dont la valeur est dans la liste. Un texte s’écrit entre apostrophes.",code:`SELECT quantite
FROM stock
WHERE nom IN ('Clavier', 'Souris')
ORDER BY quantite;`,rend:"3\n12",erreur:"Oublier les apostrophes : SQL cherche alors une colonne nommée Clavier."},
 motif:{langue:"sql",nom:"Chercher un morceau de texte",dit:"Avec LIKE, % remplace n’importe quelle suite de lettres. '%ris%' veut dire : contient ris.",code:`SELECT nom
FROM stock
WHERE nom LIKE '%ris%';`,rend:"Souris",erreur:"Oublier les % : LIKE 'ris' cherche un nom qui vaut exactement ris."},
 cas:{langue:"sql",nom:"Choisir une valeur",dit:"CASE teste chaque WHEN dans l’ordre et prend le premier qui est vrai. AS donne un nom à la colonne.",code:`SELECT nom,
  CASE
    WHEN quantite > 10 THEN 'beaucoup'
    WHEN quantite > 0 THEN 'un peu'
    ELSE 'rien'
  END AS niveau
FROM stock
ORDER BY nom;`,rend:"Clavier | beaucoup\nEcran | rien\nSouris | un peu",erreur:"Oublier END, ou inverser les WHEN : avec > 0 en premier, Clavier serait « un peu »."},

 /* HTML et CSS : l'exemple se voit au lieu de s'afficher en texte. */
 fond:{langue:"web",nom:"Changer la couleur du fond",dit:"background change la couleur du fond. Un code comme #ffe8a3 désigne une couleur précise.",html:"<p>Samedi à 10 h</p>",code:`p {
  background: #ffe8a3;
}`,rend:"Le paragraphe a un fond jaune clair.",erreur:"Oublier le # devant le code : la ligne est ignorée."},
 depliant:{langue:"web",nom:"Un texte qui s’ouvre",dit:"details cache un texte. summary est la phrase à toucher pour l’ouvrir.",html:"",code:`<details>
  <summary>Voir l’adresse</summary>
  <p>12 rue du Port</p>
</details>`,rend:"Seul « Voir l’adresse » se voit. L’adresse apparaît quand on touche la phrase.",erreur:"Écrire l’adresse dans summary : elle serait toujours visible."},
 ancre:{langue:"web",nom:"Un lien vers un endroit de la page",dit:"href=\"#contact\" mène à l’élément qui porte id=\"contact\".",html:"",code:`<a href="#contact">Me joindre</a>
<h2 id="contact">Contact</h2>`,rend:"Un lien « Me joindre », qui mène au titre Contact.",erreur:"Mettre le # dans id aussi. Il s’écrit seulement dans href."},
 grille:{langue:"web",nom:"Ranger en colonnes",dit:"display: grid range les éléments en grille. repeat(3, 1fr) fait 3 colonnes de même largeur.",html:"<div class=\"grille\"><p>A</p><p>B</p><p>C</p></div>",code:`.grille {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}`,rend:"A, B et C sont côte à côte.",erreur:"Écrire la règle sur les éléments. Elle va sur la boîte qui les contient."},
 "petit-ecran":{langue:"web",nom:"Une règle pour petit écran",dit:"@media (max-width: 600px) applique ses règles seulement si l’écran fait 600 pixels ou moins.",html:"<p>Bonjour</p>",code:`p {
  color: green;
}
@media (max-width: 600px) {
  p {
    color: red;
  }
}`,rend:"Le texte est rouge sur un petit écran, vert sur un grand.",erreur:"Placer @media avant la règle générale : la dernière règle écrite l’emporte."}
});
// Le programme entier que le moteur reçoit. En C, un extrait est placé dans main, comme dans les leçons.
export const programme=x=>x.langue==="c"&&!x.code.startsWith("#include")?"#include <stdio.h>\nint main(void) {\n"+x.code.split("\n").map(l=>"  "+l).join("\n")+"\n  return 0;\n}":x.code;
export const nouveautes=id=>outilsDe(id).map(({cle,premiere})=>({...fiches[cle],cle,premiere}));
