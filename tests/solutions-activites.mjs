// Une réponse juste par activité de l'atelier et du Studio, écrite seulement avec ce que l'élève a déjà vu :
// les leçons placées avant elle, et les fiches affichées au-dessus. Sert aux tests et au parcours navigateur.
export const solutions=Object.freeze({
 "js-first":`function doubler(n) {
  return n * 2;
}`,
 "js-access":`function acces(age) {
  if (age >= 18) {
    return "autorisé";
  }
  return "refusé";
}`,
 "js-scores":`function mention(score) {
  if (score >= 16) return "excellent";
  if (score >= 10) return "réussi";
  return "à revoir";
}`,
 "js-cart":`function totalPanier(prix) {
  let total = 0;
  for (const prixUnitaire of prix) {
    total += prixUnitaire;
  }
  return total;
}`,
 "js-collatz":`function etapes(n) {
  let compte = 0;
  while (n !== 1) {
    if (n % 2 === 0) {
      n = n / 2;
    } else {
      n = 3 * n + 1;
    }
    compte = compte + 1;
  }
  return compte;
}`,
 "js-two-fer":`function twoFer(nom = "you") {
  return "One for " + nom + ", one for me.";
}`,
 "js-darts":`function score(x, y) {
  let carre = x * x + y * y;
  if (carre <= 1) {
    return 10;
  }
  if (carre <= 25) {
    return 5;
  }
  if (carre <= 100) {
    return 1;
  }
  return 0;
}`,
 "js-diff-squares":`function squareOfSum(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) {
    total = total + i;
  }
  return total * total;
}
function sumOfSquares(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) {
    total = total + i * i;
  }
  return total;
}
function differenceOfSquares(n) {
  return squareOfSum(n) - sumOfSquares(n);
}`,
 "js-leap":`function leap(annee) {
  if (annee % 400 === 0) {
    return true;
  }
  if (annee % 100 === 0) {
    return false;
  }
  if (annee % 4 === 0) {
    return true;
  }
  return false;
}`,
 "js-rain-drops":`function convert(nombre) {
  let son = "";
  if (nombre % 3 === 0) {
    son = son + "Pling";
  }
  if (nombre % 5 === 0) {
    son = son + "Plang";
  }
  if (nombre % 7 === 0) {
    son = son + "Plong";
  }
  if (son === "") {
    return String(nombre);
  }
  return son;
}`,
 "js-hamming":`function hamming(a, b) {
  let ecarts = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      ecarts = ecarts + 1;
    }
  }
  return ecarts;
}`,
 "js-reverse-string":`function reverse(texte) {
  let envers = "";
  for (let i = 0; i < texte.length; i++) {
    envers = texte[i] + envers;
  }
  return envers;
}`,
 "js-pangram":`function estPangramme(texte) {
  const alphabet = "abcdefghijklmnopqrstuvwxyz";
  let petit = texte.toLowerCase();
  for (let i = 0; i < alphabet.length; i++) {
    if (petit.includes(alphabet[i]) === false) {
      return false;
    }
  }
  return true;
}`,
 "js-resistor-color":`function codeCouleur(couleur) {
  const couleurs = ["noir", "marron", "rouge", "orange", "jaune", "vert", "bleu", "violet", "gris", "blanc"];
  return couleurs.indexOf(couleur);
}`,
 "js-resistor-color-duo":`function valeur(couleurs) {
  const liste = ["noir", "marron", "rouge", "orange", "jaune", "vert", "bleu", "violet", "gris", "blanc"];
  return liste.indexOf(couleurs[0]) * 10 + liste.indexOf(couleurs[1]);
}`,
 "js-high-scores":`function latest(scores) {
  return scores[scores.length - 1];
}
function personalBest(scores) {
  let record = scores[0];
  for (let i = 0; i < scores.length; i++) {
    if (scores[i] > record) {
      record = scores[i];
    }
  }
  return record;
}
function personalTopThree(scores) {
  const tries = [...scores].sort((a, b) => b - a);
  return tries.slice(0, 3);
}`,
 "python-stock":`stock = [12, 3, 0, 5, 8]
for quantite in stock:
    if quantite < 5:
        print(quantite)`,
 "python-hello":`def hello():
    return 'Hello, World!'`,
 "python-total":`def total(prix, quantite):
    return prix * quantite`,
 "python-triangle":`def est_triangle(a, b, c):
    if a > 0 and b > 0 and c > 0 and a + b > c and a + c > b and b + c > a:
        return True
    return False`,
 "python-collatz":`def steps(nombre):
    compte = 0
    while nombre != 1:
        if nombre % 2 == 0:
            nombre = nombre // 2
        else:
            nombre = 3 * nombre + 1
        compte = compte + 1
    return compte`,
 "python-perfect-numbers":`def classer_nombre(n):
    total = 0
    for i in range(1, n):
        if n % i == 0:
            total = total + i
    if total == n:
        return "parfait"
    if total > n:
        return "abondant"
    return "déficient"`,
 "python-two-fer":`def two_fer(name="you"):
    return "One for " + name + ", one for me."`,
 "python-difference-of-squares":`def carre_somme(n):
    total = 0
    for i in range(n + 1):
        total = total + i
    return total * total

def somme_carres(n):
    total = 0
    for i in range(n + 1):
        total = total + i * i
    return total

def difference(n):
    return carre_somme(n) - somme_carres(n)`,
 "python-leap":`def leap_year(year):
    if year % 400 == 0:
        return True
    if year % 100 == 0:
        return False
    if year % 4 == 0:
        return True
    return False`,
 "python-raindrops":`def convert(nombre):
    son = ""
    if nombre % 3 == 0:
        son = son + "Pling"
    if nombre % 5 == 0:
        son = son + "Plang"
    if nombre % 7 == 0:
        son = son + "Plong"
    if son == "":
        return str(nombre)
    return son`,
 "python-sum-of-multiples":`def somme_multiples(limite, diviseurs):
    total = 0
    for n in range(limite):
        multiple = 0
        for i in range(len(diviseurs)):
            if n % diviseurs[i] == 0:
                multiple = 1
        if multiple == 1:
            total = total + n
    return total`,
 "python-armstrong":`def est_armstrong(n):
    texte = str(n)
    total = 0
    for i in range(len(texte)):
        total = total + int(texte[i]) ** len(texte)
    if total == n:
        return True
    return False`,
 "python-hamming":`def distance(a, b):
    ecarts = 0
    for i in range(len(a)):
        if a[i] != b[i]:
            ecarts = ecarts + 1
    return ecarts`,
 "python-isogram":`def is_isogram(mot):
    petit = mot.lower()
    vues = ""
    for i in range(len(petit)):
        if petit[i].isalpha():
            if petit[i] in vues:
                return False
            vues = vues + petit[i]
    return True`,
 "python-pangram":`def is_pangram(phrase):
    alphabet = "abcdefghijklmnopqrstuvwxyz"
    petit = phrase.lower()
    nombre = 0
    for i in range(26):
        if alphabet[i] in petit:
            nombre = nombre + 1
    if nombre == 26:
        return True
    return False`,
 "python-acronym":`def abbreviate(phrase):
    mots = phrase.replace("-", " ").split()
    sigle = ""
    for i in range(len(mots)):
        sigle = sigle + mots[i][0].upper()
    return sigle`,
 "python-bob":`def hey(phrase):
    propre = phrase.strip()
    if propre == "":
        return "Fine. Be that way!"
    if propre.isupper() and propre.endswith("?"):
        return "Calm down, I know what I'm doing!"
    if propre.isupper():
        return "Whoa, chill out!"
    if propre.endswith("?"):
        return "Sure."
    return "Whatever."`,
 "python-anagram":`def anagrammes(mot, candidats):
    trouves = []
    modele = mot.lower()
    for i in range(len(candidats)):
        essai = candidats[i].lower()
        if essai != modele and sorted(essai) == sorted(modele):
            trouves.append(candidats[i])
    return trouves`,
 "python-matching-brackets":`def crochets_valides(texte):
    pile = []
    for i in range(len(texte)):
        signe = texte[i]
        if signe in "([{":
            pile.append(signe)
        if signe in ")]}":
            if len(pile) == 0:
                return False
            paire = pile[len(pile) - 1] + signe
            pile.pop()
            if paire != "()" and paire != "[]" and paire != "{}":
                return False
    if len(pile) == 0:
        return True
    return False`,
 "python-rna-transcription":`def to_rna(brin):
    paires = {"G": "C", "C": "G", "T": "A", "A": "U"}
    resultat = ""
    for i in range(len(brin)):
        resultat = resultat + paires[brin[i]]
    return resultat`,
 "sql-stock":"SELECT nom, quantite FROM stock WHERE quantite < 5 ORDER BY quantite;",
 "sql-out-of-stock":"SELECT nom, quantite FROM stock WHERE quantite = 0 ORDER BY nom;",
 "sql-top":"SELECT nom, quantite FROM stock ORDER BY quantite DESC LIMIT 2;",
 "sql-count-low":"SELECT COUNT(*) FROM stock WHERE quantite < 5;",
 "sql-total":"SELECT SUM(quantite) FROM stock;",
 "sql-max":"SELECT MAX(quantite) FROM stock;",
 "sql-min":"SELECT MIN(quantite) FROM stock;",
 "sql-average":"SELECT AVG(quantite) FROM stock;",
 "sql-range":"SELECT MAX(quantite) - MIN(quantite) FROM stock;",
 "sql-between":"SELECT nom, quantite FROM stock WHERE quantite BETWEEN 1 AND 5 ORDER BY nom;",
 "sql-in":"SELECT nom, quantite FROM stock WHERE nom IN ('Souris', 'Ecran') ORDER BY nom;",
 "sql-like":"SELECT nom, quantite FROM stock WHERE nom LIKE '%a%' ORDER BY nom;",
 "sql-case":"SELECT nom, CASE WHEN quantite = 0 THEN 'rupture' WHEN quantite < 5 THEN 'bas' ELSE 'ok' END AS etat FROM stock ORDER BY nom;"
});
// Ce qui trahit l'emploi d'un outil. Un outil absent d'ici n'est pas cherché : la liste couvre toutes les fiches de code.
export const traces=Object.freeze({
 c:{"plus-plus":/\b(?!i\b)\w+(?:\+\+|--)/,"commentaire-c":/\/\//,"tableau-recu":/\(int \*(?!p\b|a\b)\w+/,"fin-texte":/char \*/,"division-c":/ \/ /,retour:/\\n[^"]/},
 js:{"commentaire-js":/\/\//,"si-court":/if \([^{]*\) return/,"pour-chaque-js":/for \(const \w+ of/,"plus-egal":/\+=/,"different-js":/!==/,"division-js":/ \/ /,"vrai-faux-js":/\b(?:true|false)\b/,"coller-js":/""|" \+|\+ "|envers/,"defaut-js":/\(\w+ = "/,"texte-js":/String\(/,"minuscules-js":/toLowerCase/,"contient-js":/includes/,position:/indexOf/,"tri-js":/\.sort|\.\.\./,couper:/\.slice/,inconnu:/\bjoin\b|\bsplit\b|\bMath\.|\.at\(|\bset\b|\bMap\b|=>(?! b - a)|\breverse et\b/i},
 python:{pass:/\bpass\b/,"commentaire-python":/#/,"pour-chaque-python":/for \w+ in (?!range)\w+:/,"different-python":/!=/,"division-python":/\/\//,"depart-range":/range\(\w+, /,"vrai-faux-python":/\b(?:True|False)\b/,"coller-python":/[^=]= ""|" \+|\+ "/,"defaut-python":/\(\w+=["']/,"texte-python":/\bstr\(/,"nombre-python":/\bint\(/,puissance:/\*\*/,"minuscules-python":/lower/,"majuscules-python":/upper\(\)(?<!isupper\(\))/,"lettre-python":/isalpha/,"contient-python":/if .* in /,remplacer:/replace\(/,decouper:/split/,nettoyer:/strip/,"tout-majuscule":/isupper/,"fin-de-texte":/endswith/,"tri-python":/sorted/,"cle-variable":/paires\[/,inconnu:/\bjoin\b|\bset\b|\bany\(|\ball\(|\bf"|\blambda\b|\bnot\b|\[-1\]|<=.*ensemble|ensemble.*<=/},
 sql:{max:/\bMAX\(/,min:/\bMIN\(/,moyenne:/\bAVG\(/,entre:/\bBETWEEN\b/,parmi:/\bIN\b/,motif:/\bLIKE\b/,cas:/\bCASE\b/,inconnu:/\bGROUP BY|\bJOIN\b|\bHAVING\b/}
});
