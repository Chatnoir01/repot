// Ce que l'élève sait faire, notion par notion, d'après ses leçons, son entraînement et ses projets.
// Chaque niveau vient d'un résultat enregistré. Finir une leçon ne vaut jamais « réussi ».
import {lecons} from "../lecon/lecons.mjs";
import {competences,competencesDe} from "../lecon/entrainement.mjs";
import {projets} from "../lecon/projets.mjs";
import {demontrees,epreuves} from "../lecon/epreuves.mjs";

// Maîtrisée : retenue dans la durée, et réussie sans aide sur un problème nouveau. Une seule des deux preuves ne suffit pas.
// signe et case : l'apparence. La force 3 demande d'avoir retrouvé la notion après 1 jour, puis 3 jours.
export const niveauxNotion=Object.freeze({
 maitrisee:{nom:"Maîtrisée",signe:"★",case:"valide"},
 retenue:{nom:"Retenue dans la durée",signe:"✓",case:"valide"},
 reussie:{nom:"Réussie sans aide",signe:"✓",case:"encours"},
 encours:{nom:"En cours",signe:"•",case:"encours"},
 fragile:{nom:"À reprendre",signe:"!",case:"fragile"},
 neuve:{nom:"À découvrir",signe:"",case:"neuf"}
});
export const RETENUE=3;

// Quelles notions une étape de projet demande d'écrire. Les étapes de la page se lisent dans leur partie.
export const notionsProjet=Object.freeze({
 cagnotte:{total:["ecrire-boucle"],reste:["comparer"],record:["ecrire-boucle","comparer"],gros:["ecrire-boucle","comparer"]},
 jeu:{gagner:["ecrire-fonction"],bonus:["ecrire-fonction","comparer"],duree:["ecrire-fonction","comparer"],record:["ecrire-fonction","ecrire-boucle"]},
 films:{ajout:["ecrire-liste"],avis:["ecrire-objet"],favori:["ecrire-objet"],soiree:["ecrire-liste","ecrire-objet"],compte:["ecrire-texte","ecrire-objet"]},
 page:Object.fromEntries(projets.page.scenes.filter(s=>s.type==="page").map(s=>[s.id,[s.partie==="css"?"ecrire-css":"ecrire-html"]]))
});

export function appliquees(etatsProjets={}){
 const r=new Map();
 for(const [id,etapes] of Object.entries(notionsProjet)){
  const e=etatsProjets[id];if(!e)continue;
  // `codes` ne contient que du code accepté par le vrai moteur.
  for(const [etape,notions] of Object.entries(etapes))if(e.codes?.[etape]&&!e.aides.includes(etape)&&!e.passes.includes(etape))for(const n of notions)if(!r.has(n))r.set(n,projets[id].titre);
 }
 return r;
}

export function niveauNotion(c,lecon){
 // Une erreur remet l'échéance à l'instant de la réponse : c'est la trace d'un dernier essai raté.
 if(c&&c.du===c.vu)return "fragile";
 if(c?.force>=RETENUE)return "retenue";
 if(c?.force>=1)return "reussie";
 return c||lecon?.position>0||lecon?.termine?"encours":"neuve";
}

export function modeleNotions(donnees={lecons:{}},entrainement={comp:{}},etatsProjets={},maintenant=Date.now(),etatsEpreuves={}){
 const reutilisees=appliquees(etatsProjets),prouvees=demontrees(etatsEpreuves),aReprendre=[];
 const groupes=Object.entries(lecons).map(([id,l])=>{
  const etat=donnees.lecons[id],items=competencesDe(id).map(n=>{
   const c=entrainement.comp[n],preuve=prouvees.get(n),base=niveauNotion(c,etat),niveau=base==="retenue"&&preuve?"maitrisee":base,due=Boolean(c)&&niveau!=="fragile"&&c.du<=maintenant;
   const item={id:n,titre:competences[n].nom,niveau,due,projet:reutilisees.get(n)||null,epreuve:preuve?epreuves[preuve.epreuve].titre:null,href:"lecon/index.html?s="+id};
   if(niveau==="fragile"||due)aReprendre.push({...item,langage:l.titre});
   return item;
  });
  return {id,titre:l.titre,items,entamee:items.some(i=>i.niveau!=="neuve"||i.projet||i.epreuve)};
 });
 const items=groupes.flatMap(g=>g.items),compte=n=>items.filter(i=>i.niveau===n).length;
 // Les erreurs passent avant les simples échéances.
 aReprendre.sort((a,b)=>Number(b.niveau==="fragile")-Number(a.niveau==="fragile"));
 return {groupes,aReprendre,vide:!groupes.some(g=>g.entamee),total:items.length,maitrisees:compte("maitrisee"),retenues:compte("retenue"),reussies:compte("reussie"),reutilisees:items.filter(i=>i.projet).length,prouvees:items.filter(i=>i.epreuve).length};
}
