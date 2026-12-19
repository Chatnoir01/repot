// Adapted from Exercism problem-specifications, List Ops (MIT).
// Case 7a626a3c-03ec-42bc-9840-53f280e13067: use zero instead of the initial five for a cart.
const source="https://github.com/exercism/problem-specifications/blob/9943fd751b684ba1a6a8673c3700a6e79c10a808/exercises/list-ops/canonical-data.json";
const notice=new URL("./labs/exercise-notices/exercism-problem-specifications-MIT.txt",import.meta.url).href;
const mdn="https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Statements/for...of";

export const cartListCase=Object.freeze({
 label:"Quatre produits : 1, 2, 3 et 4",
 expression:"totalPanier([1,2,3,4])",
 expected:10
});

export function mountCartReferences(parent){
 const details=document.createElement("details");
 details.className="exercise-correction";
 const summary=document.createElement("summary");
 summary.textContent="Relire la boucle et voir la source du test";
 details.append(summary);
 for(const [text,href] of [["MDN · Parcourir un tableau avec for…of",mdn],["Exercism · Cas adapté de List Ops",source],["Licence MIT du cas Exercism",notice]]){
  const line=document.createElement("p"),link=document.createElement("a");
  link.textContent=text;
  link.href=href;
  line.append(link);
  details.append(line);
 }
 parent.append(details);
}
