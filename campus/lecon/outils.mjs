// Petites briques communes aux leçons : lignes de code repérées par une clé, programmes complets.
export const L=(cle,texte)=>({cle,texte});
export const debutC=[L("","#include <stdio.h>"),L("","int main(void) {")];
export const finC=[L("","  return 0;"),L("","}")];
export const enC=(...lignes)=>[...debutC,...lignes,...finC];
export const enveloppe=(avant,corps,apres)=>[...avant,corps,...apres].join("\n");
export const enveloppeC=(avant,corps,apres)=>enveloppe(["#include <stdio.h>","int main(void) {",...avant],corps,[...apres,"  return 0;","}"]);
