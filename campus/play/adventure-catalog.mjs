import {projectMap} from "../catalog.mjs";
const make=(id,lines,question,explanation)=>Object.freeze({id,language:projectMap[id].track,title:projectMap[id].title,brief:projectMap[id].guide.mission,concept:projectMap[id].guide.concept,hint:projectMap[id].guide.hint,example:lines.join("\n"),puzzle:Object.freeze({id:id+":order:v1",activityId:id,version:1,type:"order",language:projectMap[id].track,question,lines:Object.freeze(lines),initial:Object.freeze([lines.length-1,...lines.slice(0,-1).map((_,i)=>i)]),explanation}),code:Object.freeze({id:id+":compile:v1",activityId:id,version:1,type:"code",language:projectMap[id].track,question:projectMap[id].guide.mission,explanation:projectMap[id].guide.review})});
export const adventures=Object.freeze([
 make("c-hello",['#include <stdio.h>','int main(void) {','    printf("Salut !\\n");','    return 0;','}'],"Assemble un premier programme.","La déclaration précède main, puis viennent les instructions et la fermeture du bloc."),
 make("c-functions",["int doubler(int n) {","    return n * 2;","}"],"Assemble la fonction qui double un nombre.","La signature ouvre la fonction, return transmet le double et l’accolade ferme le bloc."),
 make("c-budget",["int disponible(int stock) {","    if (stock > 0) return 1;","    return 0;","}"],"Assemble la décision de disponibilité.","La condition traite le stock positif avant le retour de secours."),
 make("c-arrays",["int somme(int *tab, int n) {","    int i, total = 0;","    for (i = 0; i < n; i++) total += tab[i];","    return total;","}"],"Assemble la boucle de calcul.","Initialise avant de parcourir les éléments, puis renvoie le total."),
 make("js-first",["function tripler(n) {","  return n * 3;","}"],"Assemble une fonction JavaScript.","La fonction reçoit un paramètre et renvoie le résultat."),
 make("js-access",["function adulte(age) {","  if (age >= 18) return true;","  return false;","}"],"Assemble une règle d’accès.","Le cas vrai est traité avant le retour par défaut."),
 make("js-cart",["function somme(prix) {","  let total = 0;","  for (const p of prix) total += p;","  return total;","}"],"Assemble un calcul de panier.","Le total est initialisé, alimenté par chaque prix, puis retourné."),
 make("js-scores",["function score(n) {","  if (n >= 16) return 'excellent';","  if (n >= 10) return 'réussi';","  return 'à revoir';","}"],"Assemble les seuils dans le bon ordre.","Le seuil supérieur doit être testé avant le seuil inférieur.")
]);
export const adventureById=id=>adventures.find(a=>a.id===id)||null;
export const adventureVariants=Object.freeze(adventures.flatMap(a=>[a.puzzle,a.code]));
