import {creerSauvegarde,nomFichier,lireSauvegarde,resume,restaurer,TAILLE_MAX} from "./sauvegarde.mjs";
const s=(n,mot)=>n+" "+mot+(n>1?"s":"");
const phrase=r=>[s(r.lecons,"leçon")+" terminée"+(r.lecons>1?"s":""),s(r.notions,"notion")+" travaillée"+(r.notions>1?"s":""),s(r.projets,"projet")+" commencé"+(r.projets>1?"s":"")].join(", ");

export function monterSauvegarde(racine,stockage){
 const $=nom=>racine.querySelector("[data-sauvegarde="+nom+"]"),message=$("message"),accord=$("accord"),fichier=$("fichier");let prete=null;
 const dire=(texte,erreur=false)=>{message.textContent=texte;message.dataset.erreur=String(erreur);};
 const fermer=()=>{prete=null;accord.hidden=true;fichier.value="";};
 if(!stockage){dire("Ce navigateur bloque l’enregistrement : il n’y a rien à sauvegarder.",true);for(const b of [$("garder"),$("choisir")])b.disabled=true;return;}
 $("garder").addEventListener("click",()=>{
  const donnees=creerSauvegarde(stockage);
  if(!Object.keys(donnees.donnees).length){dire("Rien à sauvegarder pour l’instant. Commence une leçon, puis reviens ici.");return;}
  const url=URL.createObjectURL(new Blob([JSON.stringify(donnees)],{type:"application/json"})),a=document.createElement("a");
  a.href=url;a.download=nomFichier();a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  dire("Fichier créé : "+a.download+". Il contient aussi le code que tu as écrit. Garde-le où tu veux.");
 });
 $("choisir").addEventListener("click",()=>fichier.click());
 fichier.addEventListener("change",async()=>{
  const f=fichier.files[0];accord.hidden=true;prete=null;if(!f)return;
  const lu=f.size>TAILLE_MAX?{ok:false,raison:"Ce fichier est trop gros pour être une sauvegarde de Campus."}:lireSauvegarde(await f.text().catch(()=>""));
  if(!lu.ok){fermer();dire(lu.raison,true);return;}
  prete=lu.donnees;dire("");
  $("contenu").textContent="Sauvegarde"+(lu.date?" du "+lu.date.toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"}):"")+" : "+phrase(resume(lu.donnees))+".";
  $("actuel").textContent="Sur cet appareil : "+phrase(resume(creerSauvegarde(stockage).donnees))+". Cet avancement sera remplacé.";
  accord.hidden=false;$("titre").focus();
 });
 $("annuler").addEventListener("click",()=>{fermer();dire("Rien n’a été changé.");$("choisir").focus();});
 $("remplacer").addEventListener("click",()=>{
  const donnees=prete;if(!donnees)return;
  if(!restaurer(stockage,donnees)){fermer();dire("Le navigateur a refusé l’enregistrement. Ton avancement d’avant est toujours là.",true);return;}
  // Une activité ouverte s'enregistre en quittant la page : la sauvegarde repasse après elle.
  addEventListener("pagehide",()=>restaurer(stockage,donnees));location.reload();
 });
}
