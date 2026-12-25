// Entraînement : les vrais moteurs confirment les réponses attendues, puis des séances entières sont jouées.
// Une séance miroir (même graine, mêmes résultats) dit au script quoi répondre, sans rien exposer dans la page.
import {chromium} from "playwright";import {spawn} from "node:child_process";import {mkdir} from "node:fs/promises";import assert from "node:assert/strict";
import {creerSeance,lireEntrainement} from "../campus/lecon/entrainement.mjs";import {lecons,nouvelEtat,cleLecons} from "../campus/lecon/lecons.mjs";
const base="http://127.0.0.1:8807/campus/",server=spawn("python3",["-m","http.server","8807","--bind","127.0.0.1"],{stdio:"ignore"});let browser;
const palierWeb=palier=>Object.fromEntries(["balise","selecteur","ecrire-html","ecrire-css"].map((id,i)=>[id,{force:1,du:0,palier,serie:0,vu:i+1}]));
const moteurs=(process.env.ENTRAINEMENT_MOTEURS||"js,c,python,sql").split(",");
async function verifierMoteur(langage){
 const p=await browser.newPage();await p.goto(base+"lecon/index.html?s=jour");await p.locator("#scene h1").waitFor();
 const r=await p.evaluate(async langage=>{
  const {competences,question}=await import("./entrainement.mjs"),{executer}=await import("./moteurs.mjs"),{preparer}=await import("./lecons-donnees.mjs"),cadre=document.querySelector("#moteur"),essais=[];
  for(const id of Object.keys(competences))for(const palier of [1,2,3])for(const g of langage==="sql"?[11,29]:[11,205,3071]){
   const q=question(id,palier,g*palier),ou=id+" "+palier+" "+g;if(!["",langage].includes(q.langue||"")||langage==="sql"&&q.langue!=="sql"||q.langues&&!q.langues.includes(langage))continue;
   if(q.type==="construire")for(const v of q.cas)essais.push({ou,source:q.assemble(langage,v,q.solution.join(" ")),attendu:q.attendu(v)});
   else if(langage==="sql")essais.push({ou,source:preparer(q.lignes)+q.code().map(l=>l.texte).join("\n"),attendu:q.reponse||q.lignes.filter(q.vrai).map(l=>l[0]).join("\n")});
   else if(q.code&&q.reponse)essais.push({ou,source:q.code(langage).map(l=>l.texte).join("\n"),attendu:q.reponse});
  }
  const lot=langage==="c"?5:langage==="python"?30:20,faux=[];
  for(let i=0;i<essais.length;i+=lot){const l=essais.slice(i,i+lot),r=await executer(cadre,langage,l.map(e=>e.source));if(!r.ok)return {n:essais.length,faux:["moteur : "+r.erreur]};for(const [k,x] of r.resultats.entries())if(!x.ok||x.sortie!==l[k].attendu)faux.push({...l[k],obtenu:x.sortie||x.erreur});}
  return {n:essais.length,faux};
 },langage);
 assert.ok(r.n>=(langage==="sql"?20:100),langage+" "+r.n);assert.deepEqual(r.faux,[],langage);console.log("PASS moteur",langage,r.n,"programmes conformes");await p.close();
}
// Chaque question HTML et CSS est affichée dans une vraie page : la solution passe, la faute prévue et le code de départ échouent.
async function verifierPages(){
 const p=await browser.newPage();await p.goto(base+"lecon/index.html?s=jour");await p.locator("#scene h1").waitFor();
 const r=await p.evaluate(async()=>{
  const {question}=await import("./entrainement.mjs"),{webDocument}=await import("../runner.mjs"),faux=[];let n=0;
  const lire=(q,code)=>new Promise(ok=>{const f=document.createElement("iframe"),css=q.partie==="css";f.setAttribute("sandbox","allow-same-origin");f.addEventListener("load",()=>{const v=q.criteres.map(c=>{try{return Boolean(c.ok(f.contentDocument,f.contentWindow,code));}catch{return false;}});f.remove();ok(v);},{once:true});f.srcdoc=webDocument({"index.html":css?q.html:code,"style.css":"body{font-family:system-ui,sans-serif;margin:14px}\n"+(css?code:"")},"Essai");document.body.append(f);});
  for(const id of ["ecrire-html","ecrire-css"])for(const palier of [1,2,3])await Promise.all(Array.from({length:24},async(_,g)=>{const q=question(id,palier,g*7717+13),ou=id+" "+palier+" "+g+" "+q.texte;n++;
   const [bon,presque,depart]=await Promise.all([lire(q,q.solution),lire(q,q.presque),lire(q,q.depart||"")]);if(bon.includes(false))faux.push(["solution refusée",ou,bon]);if(!presque.includes(false))faux.push(["faute acceptée",ou,q.presque]);if(!depart.includes(false))faux.push(["départ accepté",ou]);}));
  return {n,faux};
 });
 assert.deepEqual(r.faux,[]);console.log("PASS pages",r.n,"questions HTML et CSS");await p.close();
}
async function jouer({nom,cible,finies,langage,largeur,hauteur,erreurs,graine,comp={}}){
 const contexte=await browser.newContext({viewport:{width:largeur,height:hauteur},hasTouch:largeur<700,isMobile:largeur<700,reducedMotion:"reduce"}),p=await contexte.newPage(),pannes=[];p.on("pageerror",e=>pannes.push(e.message));
 await p.goto(base+"404-vide").catch(()=>{});await p.evaluate(([c,v])=>localStorage.setItem(c,v),[cleLecons,JSON.stringify({langage,lecons:Object.fromEntries(finies.map(id=>{const e=nouvelEtat(id);return [id,{...e,position:e.file.length,termine:true}];}))})]);
 const memoire=JSON.stringify({comp,jours:[]});await p.evaluate(v=>localStorage.setItem("devlab-entrainement-v1",v),memoire);
 const etat=lireEntrainement({getItem:()=>memoire}),miroir=creerSeance({etat,lecon:cible,finies,graine}),valider=p.locator("#valider"),retour=p.locator("#retour");
 await p.goto(base+"lecon/index.html?s="+(cible||"jour")+"&g="+graine);await p.locator("#scene h1").waitFor();const types=new Set();
 const controle=async ou=>{const m=await p.evaluate(()=>{const s=document.querySelector("#scene"),v=document.querySelector("#valider").getBoundingClientRect();return {x:document.documentElement.scrollWidth-innerWidth,i:s.scrollWidth-s.clientWidth,visible:v.top>=0&&v.bottom<=innerHeight,petits:[...document.querySelectorAll("button,select,a,input")].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height<43.5).map(e=>e.className+":"+e.textContent)};});assert.ok(m.x<=0&&m.i<=1,ou+" déborde "+JSON.stringify(m));assert.ok(m.visible,ou+" action hors écran");assert.ok(await p.evaluate(()=>[...document.querySelectorAll(".code")].every(c=>c.scrollWidth<=c.clientWidth+1)),ou+" code caché à droite");assert.deepEqual(m.petits,[],ou);};
 for(let i=0;i<16;i++){
  const s=miroir.question(i);if(!s)break;const ou=nom+" "+i+" "+s.competence+" "+s.palier,juste=!erreurs.includes(i);types.add(s.type);
  assert.equal(await p.locator("#scene h1").textContent(),s.titre,ou);assert.equal(await p.locator("body").getAttribute("data-type"),s.type,ou);await controle(ou);await p.screenshot({path:"design-screenshots/entr-"+nom+"-"+i+"-"+s.type+".png"});
  if(s.type==="choix"){await p.locator(".reponse").nth(juste?s.bonne:(s.bonne+1)%s.choix.length).click();await valider.click();}
  else if(s.type==="saisie"){for(const c of juste?s.reponse:"999")await p.locator(".touche").filter({hasText:c}).first().click();await valider.click();}
  else if(s.type==="tri"){for(const [k,v] of s.valeurs.entries())await p.locator(".tri li").nth(k).locator("button").nth(s.vrai(v)===juste?0:1).click();await valider.click();}
  else if(s.type==="lignes"){for(const [k,l] of s.lignes.entries())if(s.vrai(l)===juste)await p.locator(".lignes-table button").nth(k).click();await valider.click();}
  else if(s.type==="page"||s.type==="assembler"){
   const remplir=async(code,pieces)=>{if(s.type==="page"){await p.locator("textarea").fill(code);return;}while(await p.locator(".ligne-construite .trou").count())await p.locator(".ligne-construite .trou").last().click();for(const j of pieces)await p.locator(".reserve .ligne-libre:enabled").getByText(j,{exact:true}).first().click();};
   assert.equal(await p.locator(".solution").isVisible(),false,ou+" la solution attend une erreur");
   if(!juste){await remplir(s.presque,s.presquePieces);await valider.click();await retour.waitFor();assert.equal(await retour.getAttribute("data-ton"),"faux",ou);assert.ok(await p.locator(".solution").isVisible(),ou);await controle(ou+" écart");await p.screenshot({path:"design-screenshots/entr-"+nom+"-"+i+"-ecart.png"});}
   await remplir(s.solution,s.pieces);await p.waitForTimeout(400);assert.equal(await p.locator(".criteres [data-verdict]").count(),0,ou+" rien n’est coché avant la vérification");await p.screenshot({path:"design-screenshots/entr-"+nom+"-"+i+"-rempli.png"});await valider.click();await p.waitForFunction(()=>document.querySelector("#valider").textContent==="Continuer",null,{timeout:10000});
  }
  else{
   const poser=async liste=>{for(const j of liste)await p.locator(".reserve .ligne-libre:enabled").getByText(j,{exact:true}).first().click();};
   if(!juste){await poser(s.solution.slice(0,2));await valider.click();await retour.waitFor({timeout:120000});assert.equal(await retour.getAttribute("data-ton"),"faux",ou);await controle(ou+" écart");await p.screenshot({path:"design-screenshots/entr-"+nom+"-"+i+"-ecart.png"});while(await p.locator(".ligne-construite .trou").count())await p.locator(".ligne-construite .trou").last().click();}
   await poser(s.solution);await valider.click();await p.waitForFunction(()=>document.querySelector("#valider").textContent==="Continuer",null,{timeout:120000});
  }
  const construit=["construire","page","assembler"].includes(s.type);assert.equal(await retour.getAttribute("data-ton"),juste||construit?"juste":"faux",ou+" "+await retour.textContent());
  if(!juste&&s.pas?.length)assert.equal(await p.locator(".deroule li").count(),s.pas.length,ou+" le déroulé est montré");await controle(ou+" retour");if(!juste)await p.screenshot({path:"design-screenshots/entr-"+nom+"-"+i+"-faux.png"});
  miroir.noter(i,juste);await valider.click();
 }
 assert.equal(await p.locator("body").getAttribute("data-type"),"fin");await controle(nom+" fin");await p.screenshot({path:"design-screenshots/entr-"+nom+"-fin.png"});
 const b=miroir.bilan();assert.match(await p.locator(".consigne").textContent(),new RegExp("^"+b.justes+" question.* sur 8"));assert.equal(await p.locator(".memoires li").count(),b.competences.length);assert.equal(await p.locator(".semaine li[data-fait]").count(),1);
 const garde=await p.evaluate(()=>JSON.parse(localStorage.getItem("devlab-entrainement-v1")));for(const [id,c] of Object.entries(etat.comp))assert.deepEqual([garde.comp[id].force,garde.comp[id].palier],[c.force,c.palier],nom+" "+id);
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem("devlab-lecon-v1")).langage),langage);
 // L'accueil montre le chemin et ce qui est retenu.
 await p.goto(base);await p.locator(".chemin-seance:not([hidden])").waitFor();assert.equal(await p.locator('.etape[data-etat="finie"]').count(),finies.length);assert.equal(await p.locator(".chemin .semaine li[data-fait]").count(),1);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.locator("#chemin").screenshot({path:"design-screenshots/entr-"+nom+"-chemin.png"});
 assert.deepEqual(pannes,[]);console.log("PASS séance",nom,[...types].join(" "));await contexte.close();
}
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 await mkdir("design-screenshots",{recursive:true});browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
 const tout=Object.keys(lecons);
 const demandees=process.env.SEANCES?.split(",");
 await verifierPages();if(!demandees)await Promise.all(moteurs.map(verifierMoteur));
 await Promise.all([
  {nom:"debut",cible:"premiers-pas",finies:["premiers-pas"],langage:"js",largeur:375,hauteur:667,erreurs:[0,1],graine:41},
  {nom:"boucles",cible:"boucles",finies:tout.slice(0,4),langage:"c",largeur:320,hauteur:568,erreurs:[2],graine:42},
  {nom:"jour",cible:null,finies:tout.slice(1,5),langage:"js",largeur:1280,hauteur:800,erreurs:[0],graine:43},
  ...(moteurs.includes("sql")?[{nom:"sql",cible:"sql",finies:["sql"],langage:"js",largeur:375,hauteur:667,erreurs:[0,1,2],graine:44}]:[]),
  {nom:"combiner",cible:"combiner",finies:["combiner"],langage:"js",largeur:320,hauteur:568,erreurs:[0,2],graine:52,comp:Object.fromEntries(["logique","reste","ecrire-logique"].map((id,i)=>[id,{force:1,du:0,palier:2,serie:0,vu:i+1}]))},
  {nom:"objets",cible:"objets",finies:["objets"],langage:"c",largeur:320,hauteur:568,erreurs:[1],graine:46},
  {nom:"pile",cible:"pile",finies:["pile"],langage:"js",largeur:320,hauteur:568,erreurs:[0],graine:50},
  {nom:"pointeurs",cible:"pointeurs",finies:["pointeurs"],langage:"js",largeur:375,hauteur:667,erreurs:[1],graine:51},
  {nom:"listes",cible:"listes",finies:["texte","listes"],langage:"js",largeur:375,hauteur:667,erreurs:[0],graine:47},
  {nom:"web",cible:"web",finies:["web"],langage:"js",largeur:375,hauteur:667,erreurs:[1,2],graine:45},
  {nom:"web2",cible:"web",finies:["web"],langage:"js",largeur:320,hauteur:568,erreurs:[2],graine:48,comp:palierWeb(2)},
  {nom:"web3",cible:"web",finies:["web"],langage:"python",largeur:1280,hauteur:800,erreurs:[3],graine:49,comp:palierWeb(3)}
 ].filter(x=>!demandees||demandees.includes(x.nom)).map(jouer));
}finally{await browser?.close();server.kill();}
