// Joue les mini-projets de bout en bout, avec les vrais moteurs et une vraie partie.
import {chromium} from "playwright";import {spawn} from "node:child_process";import {mkdir,readFile} from "node:fs/promises";import assert from "node:assert/strict";
import {projets} from "../campus/lecon/projets.mjs";
const base="http://127.0.0.1:8809/campus/",server=spawn("python3",["-m","http.server","8809","--bind","127.0.0.1"],{stdio:"ignore"});let browser;
const fausses={total:{js:"for (let i = 0; i < 4; i++) {\n  total = dons[i];\n}",python:"for i in range(4):\n    total = dons[i]",c:"  for (i = 0; i < 4; i++) {\n    total = dons[i];\n  }"},soiree:{js:"for (let i = 0; i < films.length; i++) {\n  if (films[i].minutes < temps) {\n    soiree.push(films[i].titre);\n  }\n}",python:"for i in range(len(films)):\n    if films[i][\"minutes\"] < temps:\n        soiree.append(films[i][\"titre\"])"},gagner:"function gagner(points) {\n  points + 10;\n}",titre:"<h1>Mon chat<h1>\n<p>Le roi.</p>"};
async function jouer(id,langue,largeur,hauteur){
 const contexte=await browser.newContext({viewport:{width:largeur,height:hauteur},hasTouch:largeur<700,isMobile:largeur<700,reducedMotion:"reduce",acceptDownloads:true}),p=await contexte.newPage(),pannes=[];p.on("pageerror",e=>pannes.push(e.message));
 const nom=id+"-"+langue+"-"+largeur,valider=p.locator("#valider"),retour=p.locator("#retour"),jeu=p.frameLocator(".terrain iframe"),photo=x=>p.screenshot({path:"design-screenshots/projet-"+nom+"-"+x+".png"});
 const controle=async ou=>{const m=await p.evaluate(()=>{const s=document.querySelector("#scene"),v=document.querySelector("#valider").getBoundingClientRect();return {x:document.documentElement.scrollWidth-innerWidth,i:s.scrollWidth-s.clientWidth,visible:v.top>=0&&v.bottom<=innerHeight,petits:[...document.querySelectorAll("button,select,a,summary")].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height<43.5).map(e=>e.className+":"+e.textContent)};});assert.ok(m.x<=0&&m.i<=1,ou+" déborde "+JSON.stringify(m));assert.ok(m.visible,ou);assert.deepEqual(m.petits,[],ou);};
 const attrape=async n=>{for(let i=0;i<n;i++){await jeu.locator("button[data-etoile]").waitFor({timeout:8000});await jeu.locator("button[data-etoile]").dispatchEvent("pointerdown");await p.waitForTimeout(60);}};
 await p.goto(base);await p.locator('.etape.projet a[href$="p='+id+'"]').click();await p.locator(".plan").waitFor();await controle(nom+" plan");await photo("plan");
 if(projets[id].langues.length>1)await p.locator("#langage").selectOption(langue);await valider.click();const codes={};
 for(const brute of projets[id].scenes.slice(1)){
  const s=brute.selon?{...brute,...brute.selon(codes)}:brute,ou=nom+" "+s.id;assert.equal(await p.locator("#scene h1").textContent(),s.titre,ou);assert.ok(await p.locator("#langage").isHidden(),"le langage ne change plus en route");await controle(ou);
  if(!s.exemple)break;
  const vu=await p.evaluate(()=>{const t=document.querySelector("textarea").getBoundingClientRect(),v=document.querySelector("#valider").getBoundingClientRect();return Math.round(v.top-t.top);});assert.ok(vu>=70,ou+" l’éditeur est visible sans défiler : "+vu);
  if(fausses[s.id]){await p.locator("textarea").fill(fausses[s.id][langue]||fausses[s.id]);await valider.click();await retour.waitFor({timeout:120000});assert.equal(await retour.getAttribute("data-ton"),"faux",ou);await photo(s.id+"-ecart");
   await p.getByRole("button",{name:"Un indice"}).click();await p.locator(".solution summary").click();assert.match(await p.locator(".solution .fixe").textContent(),/\S/);await controle(ou+" solution");}
  const code=s.exemple(codes,langue);await p.locator("textarea").fill(code);
  if(s.id===projets[id].scenes[2].id){await p.reload();assert.equal(await p.locator("textarea").inputValue(),code,"le code en cours de frappe est gardé");}
  await valider.click();await p.waitForFunction(()=>document.querySelector("#valider").textContent==="Continuer",null,{timeout:120000});assert.equal(await retour.getAttribute("data-ton"),"juste",ou+" "+await retour.textContent());codes[s.id]=code;await controle(ou+" réussi");await photo(s.id+"-reussi");
  if(s.type==="regle"){const cadre=await p.locator(".terrain iframe").boundingBox();assert.ok(cadre&&cadre.y>=0&&cadre.y<hauteur*.75,ou+" le jeu est visible tout de suite "+JSON.stringify(cadre));
   await jeu.locator("#go").click();const n=s.id==="bonus"?3:s.id==="reglages"?0:1;await attrape(n);if(n)await p.waitForFunction(()=>true);
   const points=async()=>Number(await jeu.locator("#points").textContent());if(s.id==="reglages"){await jeu.locator("#vies").filter({hasText:/^3$/}).waitFor({timeout:4000});}else{const prevu=s.id==="bonus"?50:10;for(let i=0;i<240&&await points()!==prevu;i++)await p.waitForTimeout(50);assert.equal(await points(),prevu,ou+" : la règle de l’élève compte les points");}await photo(s.id+"-partie");}
  await valider.click();
 }
 if(id==="cagnotte"||id==="films"){const fin=projets[id].scenes.at(-1),s={...fin,...fin.selon(codes)};assert.equal(await p.locator("textarea").inputValue(),s.code(langue).map(l=>l.texte).join("\n"));await valider.click();await p.waitForFunction(()=>document.querySelector("#valider").textContent==="Continuer",null,{timeout:120000});assert.equal(await p.locator(".ecran").textContent(),s.attendu);if(id==="films"){const e=await p.locator(".ecran").boundingBox(),q=await retour.boundingBox();assert.ok(e.y>=0&&e.y+60<q.y,nom+" le résultat est visible "+JSON.stringify([e,q]));}await photo("complet");}
 if(id==="jeu"){
  const tout=await p.locator("textarea").inputValue();await p.locator("textarea").fill(tout.replace("return points + 10;","while (true) {}"));await valider.click();await retour.waitFor();await jeu.locator("#go").click();await attrape(1);await jeu.locator("#alerte").filter({hasText:"gagner"}).waitFor({timeout:5000});assert.match(await jeu.locator("#alerte").textContent(),/ne répond pas/);await photo("regle-bloquee");
  await p.locator("textarea").fill(tout.replace("points + 10","points + 100").replace("vies = 3","vies = 1"));await valider.click();await retour.waitFor();await jeu.locator("#go").click();await attrape(1);await jeu.locator("#bilan").filter({hasText:"Record : 100"}).waitFor({timeout:8000});await photo("libre");
 }
 if(id==="page"){const [d]=await Promise.all([p.waitForEvent("download"),p.getByRole("button",{name:"Télécharger ma page"}).click()]),f=await readFile(await d.path(),"utf8");assert.equal(d.suggestedFilename(),"ma-page.html");assert.match(f,/Mon chat Pixel/);assert.match(f,/color: purple/);const q=await contexte.newPage();await q.setContent(f);assert.equal(await q.locator("li").count(),3);await q.close();await photo("vitrine");}
 await controle(nom+" final");await valider.click();assert.equal(await p.locator("#scene h1").textContent(),"Projet terminé !");await controle(nom+" fin");await photo("fin");
 await p.goto(base);assert.equal(await p.locator('.etape.projet[data-projet="finie"]').count(),1);
 await p.goto(base+"lecon/index.html?p="+id);assert.equal(await p.locator("#scene h1").textContent(),projets[id].scenes.at(-1).titre,"un projet fini se rouvre, sans rien perdre");
 assert.deepEqual(pannes,[]);console.log("PASS projet",nom);await contexte.close();
}
try{
 for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 await mkdir("design-screenshots",{recursive:true});browser=await chromium.launch({executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
 const demandes=process.env.PROJETS?.split(","),parties=[["cagnotte","js",375,667],["cagnotte","c",320,568],["cagnotte","python",1280,800],["jeu","js",375,667],["jeu","js",1280,800],["films","js",320,568],["films","python",375,667],["films","js",1280,800],["page","web",375,667]].filter(x=>!demandes||demandes.includes(x[0]));
 for(let i=0;i<parties.length;i+=5)await Promise.all(parties.slice(i,i+5).map(x=>jouer(...x)));
}finally{await browser?.close();server.kill();}
