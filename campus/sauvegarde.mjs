// Sauvegarde complète de l'avancement : un fichier que l'élève garde, sans compte ni envoi.
// Le contenu d'un fichier choisi par l'élève n'est pas sûr : il est contrôlé avant toute écriture.
import {lireLecons} from "./lecon/lecons.mjs";
import {lireEntrainement} from "./lecon/entrainement.mjs";
import {lireProjets} from "./lecon/projets.mjs";

export const FORMAT="campus-avancement",TAILLE_MAX=6_000_000;
// Toutes les clés écrites par Campus et ses ateliers commencent ainsi ; rien d'autre n'est lu ni remplacé.
export const cleCampus=k=>typeof k==="string"&&k.length<=200&&/^(?:devlab-|campus\.)[\w.:-]+$/.test(k);
const clesDe=stockage=>Array.from({length:stockage.length},(_,i)=>stockage.key(i)).filter(cleCampus).sort();
const relever=stockage=>Object.fromEntries(clesDe(stockage).map(k=>[k,stockage.getItem(k)]));

export const creerSauvegarde=(stockage,date=new Date())=>({format:FORMAT,version:1,date:date.toISOString(),donnees:relever(stockage)});
export const nomFichier=(date=new Date())=>"campus-avancement-"+date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0")+".json";

export function lireSauvegarde(texte){
 const refus=raison=>({ok:false,raison});
 if(typeof texte!=="string"||texte.length>TAILLE_MAX)return refus("Ce fichier est trop gros pour être une sauvegarde de Campus.");
 let brut;try{brut=JSON.parse(texte);}catch{return refus("Ce fichier est abîmé ou ce n’est pas une sauvegarde de Campus.");}
 if(brut?.format!==FORMAT)return refus("Ce fichier n’est pas une sauvegarde de Campus.");
 if(brut.version!==1)return refus("Cette sauvegarde vient d’une version plus récente de Campus.");
 if(!brut.donnees||typeof brut.donnees!=="object"||Array.isArray(brut.donnees))return refus("Cette sauvegarde ne contient aucun avancement.");
 const entrees=Object.entries(brut.donnees);
 if(!entrees.length)return refus("Cette sauvegarde ne contient aucun avancement.");
 if(!entrees.every(([k,v])=>cleCampus(k)&&typeof v==="string"))return refus("Cette sauvegarde contient des données inconnues. Rien n’a été changé.");
 const date=new Date(brut.date);
 return {ok:true,donnees:Object.fromEntries(entrees),date:Number.isNaN(date.getTime())?null:date};
}

// Ce que l'élève retrouvera, relu avec les mêmes contrôles que les leçons elles-mêmes.
export function resume(donnees){
 const stockage={getItem:k=>Object.hasOwn(donnees,k)?donnees[k]:null};
 return {lecons:Object.values(lireLecons(stockage).lecons).filter(e=>e.termine).length,notions:Object.keys(lireEntrainement(stockage).comp).length,projets:Object.keys(lireProjets(stockage)).length};
}

// Tout ou rien : si le navigateur refuse une écriture, l'avancement d'avant est remis en place.
export function restaurer(stockage,donnees){
 const avant=relever(stockage),poser=d=>{for(const k of clesDe(stockage))stockage.removeItem(k);for(const [k,v] of Object.entries(d))stockage.setItem(k,v);};
 try{poser(donnees);return true;}catch{try{poser(avant);}catch{}return false;}
}
