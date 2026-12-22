// Short French labels for the deterministic advice vocabulary. No cause diagnosis, no mastery claim.
const advice=Object.freeze({
 "check-declaration":"Vérifie la déclaration et l'orthographe du nom signalé avant son utilisation.",
 "check-block":"Repère l'accolade ouvrante du bloc et vérifie qu'elle est bien refermée avant la ligne signalée.",
 "check-types":"Compare les types de la valeur attendue et de la valeur fournie (conversion, argument).",
 "inspect-diagnostic":"Relis le diagnostic exact du compilateur et la ligne concernée, puis compare avec un exemple valide.",
 "retry-runtime":"Relance l'exécution : une erreur technique ne prouve rien sur ta réponse.",
 "compare-expected-actual":"Compare la sortie attendue et la sortie observée, puis isole l'instruction concernée.",
 "check-output-reached":"Vérifie si l'affichage ou le retour prévu à cette ligne est atteint, puis compte les lignes produites.",
 "check-extra-output":"Repère les affichages supplémentaires ou les répétitions à partir de la première ligne en trop.",
 "compare-characters":"Compare les espaces, tabulations et retours à la ligne, caractère par caractère.",
 "trace-values":"Rejoue ce cas avec ses entrées et note les valeurs intermédiaires avant l'affichage.",
 "compare-value":"Compare la valeur attendue à la valeur observée, puis isole l'instruction qui la produit.",
 "check-types-and-format":"Les valeurs affichées se ressemblent mais leur type ou leur format diffère : vérifie conversions et affichage.",
 "check-result-table":"Vérifie que la requête renvoie bien une seule table de résultats.",
 "check-filter":"Compare le filtre (WHERE, JOIN, conditions) et le nombre de lignes retournées.",
 "check-row-shape":"Vérifie la structure de la ligne renvoyée.",
 "check-select-columns":"Vérifie les expressions de SELECT : une colonne manque ou est en trop.",
 "check-sql-types":"Compare le type SQL des cellules : nombre, texte et NULL ne sont pas interchangeables.",
 "check-cell-value":"Isole cette cellule et vérifie le calcul, l'agrégat ou le filtre qui la produit.",
 "boundary-comparison":"Compare les valeurs de début et de fin, notamment le seuil (< ou <=).",
 "rename-and-compare":"Renomme le compteur ou la variable pour éviter la confusion, puis compare.",
 "parallel-trace":"Trace en parallèle les deux formes ou les deux valeurs étape par étape.",
 "index-visualization":"Écris les indices à côté de chaque case et vérifie le premier et le dernier.",
 "ask-explanation":"Explique pourquoi ta prédiction diffère du résultat, puis vérifie avec un nouvel exemple.",
 "diagnostic":"Vérifie cette notion avec une nouvelle question.",
 "syntax-feedback":"Corrige la syntaxe signalée puis relance.",
 "counterexample":"Cherche un contre-exemple à ta règle.",
 "targeted-exercise":"Reprends un exercice ciblé sur cette notion.",
 "independent-transfer":"Essaie un exercice différent sans indice.",
 "delayed-review":"Réévalue cette notion plus tard, sans aide."
});
const assessments=Object.freeze({
 unknown:"Notion non encore observée.",
 "syntax-observed":"Une erreur de syntaxe a été observée.",
 "concept-to-check":"Prédiction incorrecte : notion à vérifier.",
 "difficulty-observed":"Difficulté observée sur un test.",
 practice:"Dernière pratique réussie ; ce n'est pas une preuve de maîtrise.",
 "transfer-demonstrated":"Deux réussites autonomes sur des exercices différents ; à revérifier plus tard."
});
export function adviceLabel(id){return Object.hasOwn(advice,id)?advice[id]:"Continue la pratique.";}
export function assessmentLabel(status){return Object.hasOwn(assessments,status)?assessments[status]:"";}
